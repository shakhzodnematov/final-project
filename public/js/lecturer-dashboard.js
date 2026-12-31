// Lecturer dashboard: projects to grade, and courses.

startPage(async (session) => {
  $('#first-name').textContent = session.user.first_name;
  const { waiting, courses } = await api('lecturer-dashboard');

  $('#no-waiting').hidden = waiting.length > 0;
  fillList($('#waiting'), 'waiting-row', waiting, (row, project) => {
    $('a', row).href = `project.html?id=${project.project_id}`;
    $('.date', row).textContent = `Submitted ${showDate(project.submission_date)}`;
  });

  $('#no-courses').hidden = courses.length > 0;
  fillList($('#courses'), 'course-row', courses, (row, course) => {
    $('a', row).href = `course.html?id=${course.course_id}`;
  });
});
