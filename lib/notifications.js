// Notifications for students and lecturers.
//   task        a lecturer posted a project task      -> every student of the course
//   grade       a lecturer graded a project           -> the student
//   submission  a student submitted a project         -> the lecturer
const { query, one, transaction } = require('../db');

function notifyStudentsOfTask(assignmentId) {
  return query(`INSERT INTO notifications (student_id, type, assignment_id)
    SELECT en.student_id, 'task', a.assignment_id
    FROM assignments a JOIN enrollments en ON en.course_id = a.course_id
    WHERE a.assignment_id = $1`, [assignmentId]);
}

// type is 'grade' (goes to the student) or 'submission' (goes to the lecturer).
// A second grade or submission replaces the earlier message and is unread again.
function notifyAboutProject(type, projectId) {
  const recipient = type === 'grade' ? 'student_id' : 'lecturer_id';
  return transaction(async (run) => {
    await run('DELETE FROM notifications WHERE type = $1 AND project_id = $2', [type, projectId]);
    await run(`INSERT INTO notifications (${recipient}, type, assignment_id, project_id)
      SELECT ${recipient}, $1, assignment_id, project_id FROM projects WHERE project_id = $2`, [type, projectId]);
  });
}

async function countUnread(user) {
  if (user.role === 'admin') return 0;
  const { unread } = await one(`SELECT COUNT(*) AS unread FROM notifications
    WHERE ${user.role}_id = $1 AND read_at IS NULL`, [user.id]);
  return unread;
}

function notificationText(row) {
  if (row.type === 'task') return `New project in ${row.course}: ${row.task}`;
  if (row.type === 'grade') return `${row.project} was graded: ${row.score}/100`;
  return `${row.student} submitted ${row.project}`;
}

// The page that opens when the notification is clicked.
function notificationLink(row) {
  return row.type === 'submission'
    ? `lecturer/project.html?id=${row.project_id}`
    : `student/task.html?id=${row.assignment_id}`;
}

module.exports = { notifyStudentsOfTask, notifyAboutProject, countUnread, notificationText, notificationLink };
