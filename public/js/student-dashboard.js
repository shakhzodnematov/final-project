// Student dashboard: totals, courses and tasks.

startPage(async (session) => {
  $('#first-name').textContent = session.user.first_name;
  const { totals, courses } = await api('student-dashboard');
  fill($('#totals'), {
    courses: courses.length,
    submitted: totals.submitted,
    graded: totals.graded,
    average: totals.graded ? Math.round(totals.average) : 'None yet',
  });
  $('#no-courses').hidden = courses.length > 0;

  fillList($('#courses'), 'course-block', courses, (block, course) => {
    $('.lecturer', block).textContent = course.lecturer ?? 'not chosen yet';
    $('.no-tasks', block).hidden = course.tasks.length > 0;

    fillList($('.tasks', block), 'task-row', course.tasks, (row, task) => {
      $('a', row).href = `task.html?id=${task.assignment_id}`;
      $('.topic', row).textContent = task.topic ? `Your topic: ${task.topic}` : 'No topic yet';
      $('.due', row).textContent = `Due ${showDate(task.due_date)}`;
      showStatus($('.status', row), task, task.due_date);
    });
  });
});
