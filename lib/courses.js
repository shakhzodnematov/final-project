// Gives a course to a lecturer, or to nobody (null). Projects without a grade
// move to the new lecturer; graded ones keep the lecturer who graded them.
// run comes from transaction(), so all changes are saved together.
async function assignCourse(run, courseId, lecturerId) {
  await run('UPDATE courses SET lecturer_id = $1 WHERE course_id = $2', [lecturerId, courseId]);
  if (lecturerId === null) return;

  await run(`UPDATE projects p SET lecturer_id = $1
    FROM assignments a
    WHERE a.assignment_id = p.assignment_id AND a.course_id = $2
      AND NOT EXISTS (SELECT 1 FROM evaluations ev WHERE ev.project_id = p.project_id)`, [lecturerId, courseId]);
  // Their submission messages follow, so the new lecturer can open them.
  await run(`UPDATE notifications n SET lecturer_id = p.lecturer_id
    FROM projects p
    WHERE p.project_id = n.project_id AND n.type = 'submission' AND p.lecturer_id = $1`, [lecturerId]);
}

module.exports = { assignCourse };
