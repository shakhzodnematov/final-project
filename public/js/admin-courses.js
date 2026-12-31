// Admin: add, edit and delete courses.

const form = $('#course-form');

async function loadCourses() {
  const { courses, lecturers } = await api('admin-courses');
  const select = form.elements.lecturer_id;
  select.replaceChildren(new Option('No lecturer yet', ''));
  lecturers.forEach((lecturer) => select.add(new Option(`${lecturer.name} (${lecturer.id})`, lecturer.id)));

  $('#empty').hidden = courses.length > 0;
  $('table').hidden = courses.length === 0;
  fillList($('tbody'), 'course-row', courses, (row, course) => {
    $('.lecturer', row).textContent = course.lecturer ?? 'No lecturer yet';
    $('.edit', row).setAttribute('aria-label', `Edit ${course.title}`);
    $('.edit', row).addEventListener('click', () => showForm(course));
    $('.delete', row).setAttribute('aria-label', `Delete ${course.title}`);
    $('.delete', row).addEventListener('click', () => deleteCourse(course));
  });
}

// The same form adds a course (no argument) or edits an old one.
function showForm(course = null) {
  clearForm(form);
  form.elements.course_id.value = course?.course_id ?? '';
  form.elements.title.value = course?.title ?? '';
  form.elements.lecturer_id.value = course?.lecturer_id ?? '';
  $('#form-heading').textContent = course ? 'Edit course' : 'Add a course';
  $('#form-button').textContent = course ? 'Save changes' : 'Add course';
  $('#cancel').hidden = !course;
  if (course) form.elements.title.focus();
}

async function send(data) {
  const { message } = await api('admin-courses', data);
  await loadCourses();
  showForm();
  showMessage(message);
}

function deleteCourse(course) {
  if (!confirm(`Delete the course ${course.title}? This cannot be undone.`)) return;
  send({ action: 'delete', course_id: course.course_id }).catch((error) => showMessage(error.message, true));
}

startPage(async () => {
  await loadCourses();
  onSubmit(form, send);
  $('#cancel').addEventListener('click', () => showForm());
});
