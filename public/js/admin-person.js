// Admin: create a student or lecturer, or edit one (?role=student&id=S001).

const role = getParam('role') === 'lecturer' ? 'lecturer' : 'student';
const isStudent = role === 'student';
const id = getParam('id');
const listPage = `admin/people.html?role=${role}`;

startPage(async () => {
  const { person, next_id: nextId, default_password: password, programs, courses } =
    await api(`admin-people?role=${role}&form=1&id=${encodeURIComponent(id)}`);

  const heading = person ? `Edit ${person.id}` : `Add ${role}`;
  document.title = `${heading} | Project Repository`;
  $('h1').textContent = heading;
  $('#back').textContent = `Back to ${role}s`;
  $('#back').href = ROOT + listPage;

  // A new account shows the ID and password the system will give it.
  $('#new-account').hidden = person !== null;
  $('#next-id').value = nextId;
  $('#default-password').value = password;
  $$('.role-name').forEach((el) => { el.textContent = role; });

  const form = $('#person-form');
  form.elements.role.value = role;
  form.elements.id.value = id;
  form.elements.first_name.value = person?.first_name ?? '';
  form.elements.last_name.value = person?.last_name ?? '';
  form.elements.email.value = person?.email ?? '';

  // Students have a program, lecturers have courses.
  const program = form.elements.program;
  $('#program-field').hidden = !isStudent;
  program.disabled = !isStudent;
  programs.forEach((name) => program.add(new Option(name)));
  program.value = person?.program ?? '';

  $('#courses-field').hidden = isStudent;
  $('#no-courses').hidden = courses.length > 0;
  fillList($('#course-list'), 'course-choice', isStudent ? [] : courses, (label, course) => {
    const isOwn = person !== null && course.lecturer_id === person.id;
    $('input', label).value = course.course_id;
    $('input', label).checked = isOwn;
    if (!course.lecturer_id) $('small', label).textContent = 'no lecturer yet';
    else if (!isOwn) $('small', label).textContent = `now taught by ${course.lecturer}, who will be replaced`;
  });

  $('#save').textContent = person ? 'Save changes' : `Create ${role}`;
  onSubmit(form, async (data) => {
    const { message } = await api('admin-people', data);
    goTo(listPage, message);
  });

  const reset = $('#reset');
  reset.hidden = person === null;
  reset.textContent = `Reset password to ${password}`;
  reset.addEventListener('click', async () => {
    if (!confirm(`Set the password of ${id} back to ${password}?`)) return;
    try {
      const { message } = await api('admin-people', { action: 'reset_password', role, id });
      goTo(listPage, message);
    } catch (error) {
      showMessage(error.message, true);
    }
  });
});
