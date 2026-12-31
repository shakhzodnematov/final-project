// Lecturer: post, edit and delete project tasks, and follow the students.

const courseApi = `lecturer-course?id=${encodeURIComponent(getParam('id'))}`;
const form = $('#task-form');
let today = '';

async function loadCourse() {
  const { course, tasks } = await api(courseApi);
  document.title = `${course.title} | Project Repository`;
  $('h1').textContent = course.title;
  $('#no-tasks').hidden = tasks.length > 0;

  fillList($('#tasks'), 'task-block', tasks, (block, task) => {
    block.open = task === tasks[0]; // only the newest task is open
    $('.due', block).textContent = `Due ${showDate(task.due_date)}`;
    $('.file', block).href = `${ROOT}api/download?assignment=${task.assignment_id}`;
    $('.edit', block).addEventListener('click', () => showForm(task));
    $('.delete', block).hidden = task.projects > 0;
    $('.delete', block).addEventListener('click', () => deleteTask(task));

    $('.no-students', block).hidden = task.students.length > 0;
    $('table', block).hidden = task.students.length === 0;
    fillList($('tbody', block), 'student-row', task.students, (row, student) => {
      const topic = $('.topic', row);
      topic.hidden = !student.project_id;
      topic.href = `project.html?id=${student.project_id}`;
      $('.no-topic', row).hidden = Boolean(student.project_id);
      showStatus($('.status', row), student, task.due_date);
    });
  });
}

// The same form posts a new task (no argument) or edits an old one.
function showForm(task = null) {
  clearForm(form);
  const { assignment_id: id, title, instructions, due_date: dueDate } = form.elements;
  id.value = task?.assignment_id ?? '';
  title.value = task?.title ?? '';
  instructions.value = task?.instructions ?? '';
  dueDate.value = task?.due_date ?? '';
  dueDate.min = task && task.due_date < today ? task.due_date : today;

  $('#form-heading').textContent = task ? 'Edit project task' : 'Post a project';
  $('#form-button').textContent = task ? 'Save changes' : 'Post project';
  $('#cancel').hidden = !task;
  $('#remove-file').hidden = !task?.file_name;
  $('#keep-file').textContent = task?.file_name ? `Leave empty to keep ${task.file_name}. ` : '';
  if (task) {
    form.scrollIntoView({ block: 'center' });
    title.focus();
  }
}

async function send(data) {
  const { message } = await api(courseApi, data);
  showForm();
  await loadCourse();
  showMessage(message);
}

function deleteTask(task) {
  if (!confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
  send({ action: 'delete', assignment_id: task.assignment_id }).catch((error) => showMessage(error.message, true));
}

startPage(async (session) => {
  today = session.today;
  form.elements.file.dataset.maxMb = session.max_upload_mb;
  $('#max-size').textContent = session.max_upload_mb;
  await loadCourse();
  showForm();
  onSubmit(form, send);
  $('#cancel').addEventListener('click', () => showForm());
});
