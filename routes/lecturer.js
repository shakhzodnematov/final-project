// Lecturer pages: dashboard, one course and one student project.
const express = require('express');
const { query, all, one, STILL_USED } = require('../db');
const { Fail, failIfAny, input, param, toId, requireRole } = require('../lib/http');
const { notifyStudentsOfTask, notifyAboutProject } = require('../lib/notifications');
const { readForm, readFormWithFile, storeUpload, deleteUpload } = require('../lib/uploads');

const router = express.Router();
const lecturer = requireRole('lecturer');

/* ---------- Dashboard ---------- */

router.get('/lecturer-dashboard', lecturer, async (req, res) => {
  const waiting = await all(`SELECT p.project_id, p.title, p.submission_date, c.title AS course,
      s.first_name || ' ' || s.last_name AS student
    FROM projects p
    JOIN students s ON s.student_id = p.student_id
    JOIN assignments a ON a.assignment_id = p.assignment_id
    JOIN courses c ON c.course_id = a.course_id
    LEFT JOIN evaluations ev ON ev.project_id = p.project_id
    WHERE p.lecturer_id = $1 AND p.submission_date IS NOT NULL AND ev.evaluation_id IS NULL
    ORDER BY p.submission_date`, [req.user.id]);

  const courses = await all(`SELECT c.course_id, c.title,
      (SELECT COUNT(*) FROM enrollments en WHERE en.course_id = c.course_id) AS students,
      (SELECT COUNT(*) FROM assignments a WHERE a.course_id = c.course_id) AS tasks
    FROM courses c WHERE c.lecturer_id = $1 ORDER BY c.title`, [req.user.id]);

  res.json({ waiting, courses });
});

/* ---------- One course: /api/lecturer-course?id=1 ---------- */

async function loadCourse(req, res, next) {
  req.course = await one('SELECT course_id, title FROM courses WHERE course_id = $1 AND lecturer_id = $2',
    [toId(param(req, 'id')), req.user.id]);
  if (!req.course) throw new Fail(404, 'This course does not exist or belongs to another lecturer.');
  next();
}

router.get('/lecturer-course', lecturer, loadCourse, async (req, res) => {
  const courseId = req.course.course_id;
  const tasks = await all(`SELECT a.assignment_id, a.title, a.instructions, a.due_date, a.file_name,
      COUNT(p.project_id) AS projects
    FROM assignments a LEFT JOIN projects p ON p.assignment_id = a.assignment_id
    WHERE a.course_id = $1 GROUP BY a.assignment_id
    ORDER BY a.created_at DESC, a.assignment_id DESC`, [courseId]);

  // Each task with each student of the course, whether they have started or not.
  const progress = await all(`SELECT a.assignment_id, s.student_id, s.first_name || ' ' || s.last_name AS student,
      p.project_id, p.title AS topic, p.submission_date, ev.score
    FROM assignments a
    JOIN enrollments en ON en.course_id = a.course_id
    JOIN students s ON s.student_id = en.student_id
    LEFT JOIN projects p ON p.assignment_id = a.assignment_id AND p.student_id = s.student_id
    LEFT JOIN evaluations ev ON ev.project_id = p.project_id
    WHERE a.course_id = $1 ORDER BY s.last_name, s.first_name`, [courseId]);
  tasks.forEach((task) => {
    task.students = progress.filter((row) => row.assignment_id === task.assignment_id);
  });

  res.json({ course: req.course, tasks });
});

// action=save (title, instructions, due_date, file, remove_file; assignment_id when editing)
// or action=delete (assignment_id)
router.post('/lecturer-course', lecturer, loadCourse, readFormWithFile, async (req, res) => {
  const assignmentId = input(req, 'assignment_id');
  const old = await one('SELECT * FROM assignments WHERE assignment_id = $1 AND course_id = $2',
    [toId(assignmentId), req.course.course_id]);
  if (assignmentId !== '' && !old) throw new Fail(404, 'This task was already deleted.');

  const message = input(req, 'action') === 'delete' && old ? await deleteTask(old) : await saveTask(req, old);
  res.json({ message });
});

// Posts a new task, or saves changes to an old one.
async function saveTask(req, old) {
  const { file } = req;
  const title = input(req, 'title');
  const instructions = input(req, 'instructions');
  const dueDate = input(req, 'due_date');
  const { today } = await one('SELECT CURRENT_DATE AS today');

  const errors = [];
  if (title.length < 3 || title.length > 150) errors.push('Enter a title between 3 and 150 characters.');
  if (instructions.length < 10 || instructions.length > 5000) errors.push('Write instructions of 10 to 5000 characters.');
  if (!isDate(dueDate)) errors.push('Choose a due date.');
  else if (dueDate < today && dueDate !== old?.due_date) errors.push('Choose a due date that is today or later.');
  failIfAny(errors);

  const keepFile = old && !file && input(req, 'remove_file') === '';
  const fileName = file ? file.originalname : (keepFile ? old.file_name : null);
  const filePath = file ? await storeUpload(file) : (keepFile ? old.file_path : null);

  if (old) {
    await query(`UPDATE assignments SET title = $1, instructions = $2, due_date = $3, file_name = $4, file_path = $5
      WHERE assignment_id = $6`, [title, instructions, dueDate, fileName, filePath, old.assignment_id]);
    if (!keepFile) await deleteUpload(old.file_path);
    return 'Changes saved.';
  }
  const task = await one(`INSERT INTO assignments (course_id, title, instructions, due_date, file_name, file_path)
    VALUES ($1, $2, $3, $4, $5, $6) RETURNING assignment_id`,
  [req.course.course_id, title, instructions, dueDate, fileName, filePath]);
  await notifyStudentsOfTask(task.assignment_id);
  return 'Project posted. Every student in this course gets a notification.';
}

// True for a real date written as 2027-02-20. (2027-02-31 is not real.)
function isDate(text) {
  const date = new Date(`${text}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

async function deleteTask(task) {
  try {
    await query('DELETE FROM assignments WHERE assignment_id = $1', [task.assignment_id]);
  } catch (error) {
    // The foreign key keeps a task that already has student projects.
    if (error.code !== STILL_USED) throw error;
    throw new Fail(422, 'This task has student projects, so it cannot be deleted.');
  }
  await deleteUpload(task.file_path);
  return 'Project task deleted.';
}

/* ---------- One student project: /api/lecturer-project?id=25 ---------- */

async function loadProject(req, res, next) {
  req.project = await one(`SELECT p.project_id, p.title, p.description, p.project_link, p.file_name, p.submission_date,
      s.student_id, s.first_name || ' ' || s.last_name AS student, s.email, s.program,
      a.title AS task, a.due_date, c.course_id, c.title AS course,
      COALESCE(c.lecturer_id = $1, FALSE) AS own_course, ev.score, ev.feedback
    FROM projects p
    JOIN students s ON s.student_id = p.student_id
    JOIN assignments a ON a.assignment_id = p.assignment_id
    JOIN courses c ON c.course_id = a.course_id
    LEFT JOIN evaluations ev ON ev.project_id = p.project_id
    WHERE p.project_id = $2 AND $1 IN (p.lecturer_id, c.lecturer_id)`, [req.user.id, toId(param(req, 'id'))]);
  if (!req.project) throw new Fail(404, 'This project does not exist or belongs to another course.');
  next();
}

router.get('/lecturer-project', lecturer, loadProject, (req, res) => {
  res.json({ project: req.project });
});

// Saves the grade: score and feedback
router.post('/lecturer-project', lecturer, loadProject, readForm, async (req, res) => {
  const { project } = req;
  const score = input(req, 'score');
  const feedback = input(req, 'feedback');
  const errors = [];
  if (!project.submission_date) errors.push('The student has not submitted this project yet.');
  if (!/^\d{1,3}$/.test(score) || Number(score) > 100) errors.push('Enter a score from 0 to 100.');
  if (feedback === '' || feedback.length > 3000) errors.push('Write feedback of up to 3000 characters.');
  failIfAny(errors);

  // The first save creates the evaluation, later saves update it.
  await query(`INSERT INTO evaluations (project_id, lecturer_id, score, feedback)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (project_id) DO UPDATE SET lecturer_id = EXCLUDED.lecturer_id, score = EXCLUDED.score,
      feedback = EXCLUDED.feedback, evaluation_date = NOW()`,
  [project.project_id, req.user.id, Number(score), feedback]);
  await notifyAboutProject('grade', project.project_id);
  res.json({ message: 'Grade saved. The student gets a notification.' });
});

module.exports = router;
