// Admin pages: dashboard, people (students and lecturers) and courses.
const express = require('express');
const config = require('../config');
const { query, all, one, transaction, DUPLICATE, STILL_USED } = require('../db');
const { Fail, failIfAny, input, passwordInput, param, toId, TABLES, requireRole } = require('../lib/http');
const { hashPassword, isCorrectPassword, passwordErrors } = require('../lib/passwords');
const { assignCourse } = require('../lib/courses');
const { readForm } = require('../lib/uploads');

const router = express.Router();
const admin = requireRole('admin');

/* ---------- Dashboard ---------- */

router.get('/admin-dashboard', admin, async (req, res) => {
  const totals = await one(`SELECT (SELECT COUNT(*) FROM students) AS students,
    (SELECT COUNT(*) FROM lecturers) AS lecturers,
    (SELECT COUNT(*) FROM courses) AS courses`);
  const requests = await all(`SELECT r.request_id, r.requested_at, COALESCE(s.student_id, l.lecturer_id) AS id,
      COALESCE(s.first_name || ' ' || s.last_name, l.first_name || ' ' || l.last_name) AS name
    FROM password_requests r
    LEFT JOIN students s ON s.student_id = r.student_id
    LEFT JOIN lecturers l ON l.lecturer_id = r.lecturer_id
    ORDER BY r.requested_at`);
  res.json({ totals, requests });
});

// action=approve or reject (request_id), or action=change_password
router.post('/admin-dashboard', admin, readForm, async (req, res) => {
  const action = input(req, 'action');
  if (action === 'change_password') return res.json({ message: await changeAdminPassword(req) });
  if (!['approve', 'reject'].includes(action)) throw new Fail(400, 'Unknown action.');

  await transaction(async (run) => {
    // Deleting first makes sure two clicks cannot use the same request twice.
    const { rows: [request] } = await run('DELETE FROM password_requests WHERE request_id = $1 RETURNING *',
      [toId(input(req, 'request_id'))]);
    if (!request) throw new Fail(404, 'This request was already handled.');
    if (action === 'approve') {
      const role = request.student_id ? 'student' : 'lecturer';
      await run(`UPDATE ${TABLES[role]} SET password_hash = $1 WHERE ${role}_id = $2`,
        [request.password_hash, request[`${role}_id`]]);
    }
  });
  res.json({ message: action === 'approve'
    ? 'Request approved. The new password works now.'
    : 'Request rejected. The old password still works.' });
});

async function changeAdminPassword(req) {
  const password = passwordInput(req, 'password');
  const errors = passwordErrors(password, passwordInput(req, 'password_repeat'));
  const { password_hash: saved } = await one('SELECT password_hash FROM admins WHERE admin_id = $1', [req.user.id]);
  if (!await isCorrectPassword(passwordInput(req, 'current_password'), saved)) {
    errors.push('The current password is not correct.');
  }
  failIfAny(errors);
  await query('UPDATE admins SET password_hash = $1 WHERE admin_id = $2', [await hashPassword(password), req.user.id]);
  return 'Password changed.';
}

/* ---------- Students (?role=student) and lecturers (?role=lecturer) ---------- */

const roleOf = (text) => (text === 'lecturer' ? 'lecturer' : 'student');

async function findPerson(role, id) {
  const person = await one(`SELECT *, ${role}_id AS id FROM ${TABLES[role]} WHERE ${role}_id = $1`, [id]);
  if (!person) throw new Fail(404, 'This account does not exist. It may have been deleted.');
  delete person.password_hash;
  return person;
}

// The next free ID: S010 is followed by S011, L005 by L006.
async function nextId(role, run = query) {
  const letter = role === 'student' ? 'S' : 'L';
  const { rows: [{ last }] } = await run(`SELECT COALESCE(MAX(SUBSTRING(${role}_id FROM 2)::int), 0) AS last
    FROM ${TABLES[role]} WHERE ${role}_id ~ $1`, [`^${letter}[0-9]{1,8}$`]);
  return letter + String(last + 1).padStart(3, '0');
}

// An older program that is no longer in the list stays available for its student.
function programChoices(person) {
  return [...new Set([...config.programs, ...(person?.program ? [person.program] : [])])];
}

// &q=ali: a list. &form=1: what the form needs for a new account, or with &id=S001 for an old one.
router.get('/admin-people', admin, async (req, res) => {
  const role = roleOf(param(req, 'role'));
  if (param(req, 'form') !== '') {
    const id = param(req, 'id');
    const person = id === '' ? null : await findPerson(role, id);
    return res.json({
      person,
      next_id: await nextId(role),
      default_password: config.defaultPassword,
      programs: programChoices(person),
      courses: await all(`SELECT c.course_id, c.title, c.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer
        FROM courses c LEFT JOIN lecturers l ON l.lecturer_id = c.lecturer_id ORDER BY c.title`),
    });
  }

  const pattern = `%${param(req, 'q').replace(/[%_\\]/g, '\\$&')}%`;
  const people = role === 'student'
    ? await all(`SELECT s.student_id AS id, s.first_name || ' ' || s.last_name AS name, s.email, s.program,
          STRING_AGG(c.title, ', ' ORDER BY c.title) AS courses
        FROM students s
        LEFT JOIN enrollments en ON en.student_id = s.student_id
        LEFT JOIN courses c ON c.course_id = en.course_id
        WHERE CONCAT_WS(' ', s.student_id, s.first_name, s.last_name, s.email) ILIKE $1
        GROUP BY s.student_id ORDER BY s.student_id`, [pattern])
    : await all(`SELECT l.lecturer_id AS id, l.first_name || ' ' || l.last_name AS name, l.email,
          STRING_AGG(c.title, ', ' ORDER BY c.title) AS courses
        FROM lecturers l
        LEFT JOIN courses c ON c.lecturer_id = l.lecturer_id
        WHERE CONCAT_WS(' ', l.lecturer_id, l.first_name, l.last_name, l.email) ILIKE $1
        GROUP BY l.lecturer_id ORDER BY l.lecturer_id`, [pattern]);
  res.json({ people });
});

// action=save, delete or reset_password, with role and id
router.post('/admin-people', admin, readForm, async (req, res) => {
  const role = roleOf(input(req, 'role'));
  const id = input(req, 'id');
  const person = id === '' ? null : await findPerson(role, id);
  const action = input(req, 'action');

  if (action === 'save') return res.json({ message: await savePerson(req, role, person) });
  if (action === 'delete' && person) return res.json({ message: await deletePerson(role, id) });
  if (action === 'reset_password' && person) return res.json({ message: await resetPassword(role, id) });
  throw new Fail(400, 'Unknown action.');
});

async function savePerson(req, role, old) {
  const firstName = input(req, 'first_name');
  const lastName = input(req, 'last_name');
  const email = input(req, 'email').toLowerCase();
  const program = input(req, 'program');

  const errors = [];
  if (firstName === '' || firstName.length > 60) errors.push('Enter the first name (up to 60 characters).');
  if (lastName === '' || lastName.length > 60) errors.push('Enter the last name (up to 60 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) errors.push('Enter a valid email address.');
  if (role === 'student' && !programChoices(old).includes(program)) errors.push('Choose a program from the list.');
  failIfAny(errors);

  let id = old?.id;
  const hash = old ? null : await hashPassword(config.defaultPassword);
  try {
    // The account and its courses are saved together or not at all.
    await transaction(async (run) => {
      if (old) {
        await run(`UPDATE ${TABLES[role]} SET first_name = $1, last_name = $2, email = $3 WHERE ${role}_id = $4`,
          [firstName, lastName, email, id]);
        if (role === 'student') await run('UPDATE students SET program = $1 WHERE student_id = $2', [program, id]);
      } else {
        // The lock makes a second admin wait, so two accounts never get the same ID.
        await run(`LOCK TABLE ${TABLES[role]} IN SHARE ROW EXCLUSIVE MODE`);
        id = await nextId(role, run);
        if (role === 'student') {
          await run(`INSERT INTO students (student_id, first_name, last_name, email, program, password_hash)
            VALUES ($1, $2, $3, $4, $5, $6)`, [id, firstName, lastName, email, program, hash]);
        } else {
          await run(`INSERT INTO lecturers (lecturer_id, first_name, last_name, email, password_hash)
            VALUES ($1, $2, $3, $4, $5)`, [id, firstName, lastName, email, hash]);
        }
      }
      if (role === 'lecturer') await saveTaughtCourses(run, id, req.body.courses);
    });
  } catch (error) {
    if (error.code !== DUPLICATE) throw error;
    throw new Fail(422, 'Another account already uses this email.');
  }
  return old ? 'Changes saved.'
    : `Account created. ID: ${id}, password: ${config.defaultPassword}. Give both to the ${role}.`;
}

// Gives the ticked courses to the lecturer and takes away the unticked ones.
async function saveTaughtCourses(run, lecturerId, ticked) {
  const tickedIds = [].concat(ticked ?? []).map(String);
  const { rows: courses } = await run('SELECT course_id, lecturer_id FROM courses');
  for (const course of courses) {
    const wants = tickedIds.includes(String(course.course_id));
    const has = course.lecturer_id === lecturerId;
    if (wants && !has) await assignCourse(run, course.course_id, lecturerId);
    if (!wants && has) await assignCourse(run, course.course_id, null);
  }
}

async function deletePerson(role, id) {
  try {
    await transaction(async (run) => {
      if (role === 'student') {
        await run('DELETE FROM assignment_views WHERE student_id = $1', [id]);
        await run('DELETE FROM enrollments WHERE student_id = $1', [id]);
      }
      await run(`DELETE FROM password_requests WHERE ${role}_id = $1`, [id]);
      await run(`DELETE FROM notifications WHERE ${role}_id = $1`, [id]);
      await run(`DELETE FROM ${TABLES[role]} WHERE ${role}_id = $1`, [id]);
    });
  } catch (error) {
    // Foreign keys protect past projects, courses and grades.
    if (error.code !== STILL_USED) throw error;
    throw new Fail(422, role === 'student'
      ? `${id} has projects in the repository, so the account cannot be deleted.`
      : `${id} teaches a course or supervises projects, so the account cannot be deleted.`);
  }
  return `Account ${id} deleted.`;
}

async function resetPassword(role, id) {
  await query(`UPDATE ${TABLES[role]} SET password_hash = $1 WHERE ${role}_id = $2`,
    [await hashPassword(config.defaultPassword), id]);
  await query(`DELETE FROM password_requests WHERE ${role}_id = $1`, [id]);
  return `The password of ${id} is ${config.defaultPassword} again.`;
}

/* ---------- Courses ---------- */

router.get('/admin-courses', admin, async (req, res) => {
  const courses = await all(`SELECT c.course_id, c.title, c.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer,
      (SELECT COUNT(*) FROM enrollments en WHERE en.course_id = c.course_id) AS students
    FROM courses c LEFT JOIN lecturers l ON l.lecturer_id = c.lecturer_id ORDER BY c.title`);
  const lecturers = await all(`SELECT lecturer_id AS id, first_name || ' ' || last_name AS name
    FROM lecturers ORDER BY first_name, last_name`);
  res.json({ courses, lecturers });
});

// action=save (title, lecturer_id; course_id when editing) or action=delete (course_id)
router.post('/admin-courses', admin, readForm, async (req, res) => {
  const courseId = toId(input(req, 'course_id'));
  if (input(req, 'course_id') !== '' && !await one('SELECT 1 FROM courses WHERE course_id = $1', [courseId])) {
    throw new Fail(404, 'This course was already deleted.');
  }
  const message = input(req, 'action') === 'delete' ? await deleteCourse(courseId) : await saveCourse(req, courseId);
  res.json({ message });
});

async function saveCourse(req, courseId) {
  const title = input(req, 'title');
  const lecturerId = input(req, 'lecturer_id') || null;
  const errors = [];
  if (title.length < 3 || title.length > 120) errors.push('Enter a course name between 3 and 120 characters.');
  if (lecturerId && !await one('SELECT 1 FROM lecturers WHERE lecturer_id = $1', [lecturerId])) {
    errors.push('Choose a lecturer from the list.');
  }
  failIfAny(errors);

  try {
    await transaction(async (run) => {
      if (courseId) {
        await run('UPDATE courses SET title = $1 WHERE course_id = $2', [title, courseId]);
        await assignCourse(run, courseId, lecturerId);
      } else {
        await run('INSERT INTO courses (title, lecturer_id) VALUES ($1, $2)', [title, lecturerId]);
      }
    });
  } catch (error) {
    if (error.code !== DUPLICATE) throw error;
    throw new Fail(422, 'A course with this name already exists.');
  }
  return courseId ? 'Changes saved.' : 'Course added. Students can join it now.';
}

async function deleteCourse(courseId) {
  try {
    await transaction(async (run) => {
      await run('DELETE FROM enrollments WHERE course_id = $1', [courseId]);
      await run('DELETE FROM courses WHERE course_id = $1', [courseId]);
    });
  } catch (error) {
    if (error.code !== STILL_USED) throw error;
    throw new Fail(422, 'This course has project tasks, so it cannot be deleted.');
  }
  return 'Course deleted.';
}

module.exports = router;
