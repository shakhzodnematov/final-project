// Student: join and leave courses.

async function loadCourses() {
  const { courses } = await api('student-courses');
  $('#empty').hidden = courses.length > 0;

  fillList($('#courses'), 'course-row', courses, (row, course) => {
    $('.lecturer', row).textContent = course.lecturer ?? 'not chosen yet';
    const button = $('button', row);
    button.hidden = course.joined && course.projects > 0;
    $('.has-project', row).hidden = !button.hidden;
    button.textContent = course.joined ? 'Leave' : 'Join';
    button.classList.toggle('danger', Boolean(course.joined));
    button.setAttribute('aria-label', `${button.textContent} ${course.title}`);
    button.addEventListener('click', () => changeCourse(course));
  });
}

async function changeCourse(course) {
  if (course.joined && !confirm(`Leave ${course.title}? Its tasks will disappear from your dashboard.`)) return;
  try {
    const action = course.joined ? 'leave' : 'join';
    const { message } = await api('student-courses', { action, course_id: course.course_id });
    await loadCourses();
    showMessage(message);
  } catch (error) {
    showMessage(error.message, true);
  }
}

startPage(loadCourses);
