// Student pages: dashboard, courses and one task.
const express = require('express');
const { query, all, one, DUPLICATE } = require('../db');
const { Fail, failIfAny, input, param, toId, requireRole } = require('../lib/http');
const { topicKey, topicErrors } = require('../lib/topics');
const { notifyAboutProject } = require('../lib/notifications');
const { readFormWithFile, storeUpload, deleteUpload } = require('../lib/uploads');

const router = express.Router();
const student = requireRole('student');

/* ---------- Dashboard ---------- */

router.get('/student-dashboard', student, async (req, res) => {
  const courses = await all(`SELECT c.course_id, c.title, l.first_name || ' ' || l.last_name AS lecturer
    FROM enrollments en
    JOIN courses c ON c.course_id = en.course_id
    LEFT JOIN lecturers l ON l.lecturer_id = c.lecturer_id
    WHERE en.student_id = $1 ORDER BY c.title`, [req.user.id]);

  // Each task with the student's own project and score, when they exist.
  const tasks = await all(`SELECT a.course_id, a.assignment_id, a.title, a.due_date, v.assignment_id IS NULL AS is_new,
      p.project_id, p.title AS topic, p.submission_date, ev.score
    FROM enrollments en
    JOIN assignments a ON a.course_id = en.course_id
    LEFT JOIN assignment_views v ON v.assignment_id = a.assignment_id AND v.student_id = en.student_id
    LEFT JOIN projects p ON p.assignment_id = a.assignment_id AND p.student_id = en.student_id
    LEFT JOIN evaluations ev ON ev.project_id = p.project_id
    WHERE en.student_id = $1 ORDER BY a.created_at DESC`, [req.user.id]);
  courses.forEach((course) => {
    course.tasks = tasks.filter((task) => task.course_id === course.course_id);
  });

  const totals = await one(`SELECT COUNT(p.submission_date) AS submitted, COUNT(ev.score) AS graded,
      ROUND(AVG(ev.score)) AS average
    FROM projects p LEFT JOIN evaluations ev ON ev.project_id = p.project_id
    WHERE p.student_id = $1`, [req.user.id]);

  res.json({ totals, courses });
});

/* ---------- Courses ---------- */

router.get('/student-courses', student, async (req, res) => {
  const courses = await all(`SELECT c.course_id, c.title, l.first_name || ' ' || l.last_name AS lecturer,
      en.student_id IS NOT NULL AS joined,
      (SELECT COUNT(*) FROM projects p JOIN assignments a ON a.assignment_id = p.assignment_id
       WHERE p.student_id = $1 AND a.course_id = c.course_id) AS projects
    FROM courses c
    LEFT JOIN lecturers l ON l.lecturer_id = c.lecturer_id
    LEFT JOIN enrollments en ON en.course_id = c.course_id AND en.student_id = $1
    ORDER BY c.title`, [req.user.id]);
  res.json({ courses });
});

// action=join or leave, course_id
router.post('/student-courses', student, async (req, res) => {
  const studentId = req.user.id;
  const course = await one('SELECT course_id, title FROM courses WHERE course_id = $1', [toId(input(req, 'course_id'))]);
  if (!course) throw new Fail(404, 'This course no longer exists.');

  if (input(req, 'action') === 'join') {
    await query('INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [studentId, course.course_id]);
    return res.json({ message: `You joined ${course.title}.` });
  }

  // A student stays in a course while their project is in it.
  const left = await query(`DELETE FROM enrollments en WHERE en.student_id = $1 AND en.course_id = $2 AND NOT EXISTS
    (SELECT 1 FROM projects p JOIN assignments a ON a.assignment_id = p.assignment_id
     WHERE p.student_id = en.student_id AND a.course_id = en.course_id)`, [studentId, course.course_id]);
  if (left.rowCount === 0) throw new Fail(422, `You have a project in ${course.title}, so you cannot leave it.`);
  await query(`DELETE FROM notifications n USING assignments a
    WHERE a.assignment_id = n.assignment_id AND n.student_id = $1 AND a.course_id = $2`, [studentId, course.course_id]);
  res.json({ message: `You left ${course.title}.` });
});

/* ---------- One task: /api/student-task?id=7 ---------- */

// Finds the task and the student's own project, and puts them into the request.
async function loadTask(req, res, next) {
  const assignmentId = toId(param(req, 'id'));
  // The JOIN on enrollments makes sure the student takes this course.
  req.task = await one(`SELECT a.assignment_id, a.title, a.instructions, a.due_date, a.file_name,
      c.title AS course, c.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer
    FROM assignments a
    JOIN courses c ON c.course_id = a.course_id
    JOIN enrollments en ON en.course_id = c.course_id AND en.student_id = $1
    LEFT JOIN lecturers l ON l.lecturer_id = c.lecturer_id
    WHERE a.assignment_id = $2`, [req.user.id, assignmentId]);
  if (!req.task) throw new Fail(404, 'This task does not exist or belongs to a course you do not take.');

  req.project = await one(`SELECT p.*, ev.score, ev.feedback, ev.evaluation_date
    FROM projects p LEFT JOIN evaluations ev ON ev.project_id = p.project_id
    WHERE p.assignment_id = $1 AND p.student_id = $2`, [assignmentId, req.user.id]) ?? null;
  next();
}

router.get('/student-task', student, loadTask, async (req, res) => {
  await query('INSERT INTO assignment_views (student_id, assignment_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.user.id, req.task.assignment_id]);
  if (req.project) {
    delete req.project.file_path; // the browser does not need these
    delete req.project.title_key;
  }
  res.json({ task: req.task, project: req.project });
});

// action=save_topic (title, description), release_topic, or submit_work (project_link, file)
router.post('/student-task', student, loadTask, readFormWithFile, async (req, res) => {
  const actions = { save_topic: saveTopic, release_topic: releaseTopic, submit_work: submitWork };
  const action = input(req, 'action');
  if (!Object.hasOwn(actions, action)) throw new Fail(400, 'Unknown action.');
  res.json({ message: await actions[action](req) });
});

// Reserves a new topic, or edits the reserved one.
async function saveTopic(req) {
  const { task, project, user } = req;
  const title = input(req, 'title');
  const description = input(req, 'description');
  const errors = topicErrors(title, description);
  if (project?.submission_date) {
    errors.push('This project is already submitted, so the topic cannot change.');
  } else if (!project && task.lecturer_id === null) {
    errors.push('This course has no lecturer yet. You can reserve a topic after one is chosen.');
  }
  failIfAny(errors);

  try {
    if (project) {
      await query(`UPDATE projects SET title = $1, title_key = $2, description = $3
        WHERE project_id = $4 AND submission_date IS NULL`, [title, topicKey(title), description, project.project_id]);
      return 'Topic updated.';
    }
    await query(`INSERT INTO projects (title, title_key, description, student_id, lecturer_id, assignment_id)
      VALUES ($1, $2, $3, $4, $5, $6)`,
    [title, topicKey(title), description, user.id, task.lecturer_id, task.assignment_id]);
    return 'Topic reserved. Nobody else can register it now.';
  } catch (error) {
    // The UNIQUE key on title_key stops duplicates, even when two students save at once.
    if (error.code !== DUPLICATE) throw error;
    throw new Fail(422, 'This topic is already taken by another project. Choose a different one.');
  }
}

async function releaseTopic({ project }) {
  const deleted = await query('DELETE FROM projects WHERE project_id = $1 AND submission_date IS NULL',
    [project?.project_id ?? 0]);
  if (deleted.rowCount === 0) throw new Fail(422, 'A submitted project cannot be released.');
  return 'Topic released. Other students can choose it now.';
}

// Saves the link and file. Works again as a replacement until the project is graded.
async function submitWork(req) {
  const { project, file } = req;
  if (!project) throw new Fail(422, 'Reserve a topic first.');
  if (project.score !== null) throw new Fail(422, 'This project is already graded.');

  const link = input(req, 'project_link');
  const errors = [];
  if (!/^https?:\/\//i.test(link) || !URL.canParse(link) || link.length > 500) {
    errors.push('Enter a full link that starts with https:// or http://.');
  }
  if (!file && !project.file_path) errors.push('Choose the project file.');
  failIfAny(errors);

  const fileName = file ? file.originalname : project.file_name;
  const filePath = file ? await storeUpload(file) : project.file_path;
  // Not updated when the lecturer has graded the project in the meantime.
  const saved = await query(`UPDATE projects p SET project_link = $1, file_name = $2, file_path = $3, submission_date = NOW()
    WHERE p.project_id = $4 AND NOT EXISTS (SELECT 1 FROM evaluations ev WHERE ev.project_id = p.project_id)`,
  [link, fileName, filePath, project.project_id]);
  if (saved.rowCount === 0) {
    if (file) await deleteUpload(filePath);
    throw new Fail(422, 'This project is already graded.');
  }
  if (file) await deleteUpload(project.file_path);
  await notifyAboutProject('submission', project.project_id);
  return 'Project submitted. Your lecturer gets a notification.';
}

module.exports = router;
