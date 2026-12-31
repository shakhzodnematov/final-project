// Notifications and file downloads: used by students and lecturers.
const path = require('node:path');
const express = require('express');
const { query, all, one } = require('../db');
const { input, param, toId, currentUser, requireRole } = require('../lib/http');
const { countUnread, notificationText, notificationLink } = require('../lib/notifications');
const { UPLOAD_DIR } = require('../lib/uploads');

const router = express.Router();
const member = requireRole('student', 'lecturer');

router.get('/notifications', member, async (req, res) => {
  const { role, id } = req.user;
  const rows = await all(`SELECT n.*, a.title AS task, c.title AS course, p.title AS project,
      s.first_name || ' ' || s.last_name AS student, ev.score
    FROM notifications n
    JOIN assignments a ON a.assignment_id = n.assignment_id
    JOIN courses c ON c.course_id = a.course_id
    LEFT JOIN projects p ON p.project_id = n.project_id
    LEFT JOIN students s ON s.student_id = p.student_id
    LEFT JOIN evaluations ev ON ev.project_id = n.project_id
    WHERE n.${role}_id = $1
    ORDER BY n.created_at DESC, n.notification_id DESC LIMIT 100`, [id]);

  res.json({
    notifications: rows.map((row) => ({
      id: row.notification_id,
      text: notificationText(row),
      link: notificationLink(row),
      created_at: row.created_at,
      unread: row.read_at === null,
    })),
  });
});

// action=open with id marks one message as read, action=read_all marks all.
router.post('/notifications', member, async (req, res) => {
  const { role, id } = req.user;
  if (input(req, 'action') === 'open') {
    await query(`UPDATE notifications SET read_at = NOW()
      WHERE notification_id = $1 AND ${role}_id = $2 AND read_at IS NULL`, [toId(input(req, 'id')), id]);
  } else {
    await query(`UPDATE notifications SET read_at = NOW() WHERE ${role}_id = $1 AND read_at IS NULL`, [id]);
  }
  res.json({ unread: await countUnread(req.user) });
});

// /api/download?assignment=7  the file of a task: students and the lecturer of the course
// /api/download?id=25         a submitted project: its student, supervisor and course lecturer
router.get('/download', async (req, res) => {
  const user = await currentUser(req);
  if (!user) return res.redirect('/login.html');

  const file = param(req, 'assignment') !== ''
    ? await one(`SELECT a.file_name, a.file_path FROM assignments a
        JOIN courses c ON c.course_id = a.course_id
        LEFT JOIN enrollments en ON en.course_id = c.course_id AND en.student_id = $1
        WHERE a.assignment_id = $2 AND (en.student_id IS NOT NULL OR c.lecturer_id = $1)`,
    [user.id, toId(param(req, 'assignment'))])
    : await one(`SELECT p.file_name, p.file_path FROM projects p
        JOIN assignments a ON a.assignment_id = p.assignment_id
        JOIN courses c ON c.course_id = a.course_id
        WHERE p.project_id = $1 AND $2 IN (p.student_id, p.lecturer_id, c.lecturer_id)`,
    [toId(param(req, 'id')), user.id]);

  const notFound = () => res.status(404).type('text').send('This file does not exist or belongs to another course.');
  if (!file?.file_path) return notFound();
  res.set('X-Content-Type-Options', 'nosniff');
  res.download(path.basename(file.file_path), file.file_name, { root: UPLOAD_DIR }, (error) => {
    if (error && !res.headersSent) notFound();
  });
});

module.exports = router;
