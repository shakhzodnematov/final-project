// Student: one task. Reserve a topic, submit the work, see the grade.

const taskId = getParam('id');
const taskApi = `student-task?id=${encodeURIComponent(taskId)}`;
let ownTitle = ''; // the student's own topic is not "similar" to itself

async function loadTask() {
  const { task, project } = await api(taskApi);
  document.title = `${task.title} | Project Repository`;
  ownTitle = project?.title ?? '';

  fill($('#task'), task);
  $('#lecturer').textContent = task.lecturer ?? 'not chosen yet';
  $('#due').textContent = showDate(task.due_date);
  $('#task-file').href = `${ROOT}api/download?assignment=${taskId}`;
  showStatus($('#status'), project, task.due_date);

  const isSubmitted = Boolean(project?.submission_date);
  const isGraded = project?.score != null;
  $('#grade').hidden = !isGraded;
  $('#submitted').hidden = !isSubmitted;
  $('#topic').hidden = isSubmitted;
  $('#submit').hidden = !project || isGraded;

  if (isGraded) {
    fill($('#grade'), project);
    $('#graded-on').textContent = showDate(project.evaluation_date);
  }
  if (isSubmitted) {
    fill($('#submitted'), project);
    $('#project-file').href = `${ROOT}api/download?id=${project.project_id}`;
    $('#submitted-on').textContent = showDate(project.submission_date);
  }

  // The topic form creates a new topic or edits the reserved one.
  const topicForm = $('#topic-form');
  clearForm(topicForm);
  $('#similar').hidden = true;
  $('#topic-heading').textContent = project ? 'Your topic' : 'Reserve a topic';
  $('#topic-help').textContent = project
    ? 'The topic is reserved for you. You can edit or release it until you submit.'
    : 'As you type, similar projects appear below the title.';
  $('#topic-button').textContent = project ? 'Save topic' : 'Reserve topic';
  $('#release').hidden = !project;
  topicForm.elements.title.value = project?.title ?? '';
  topicForm.elements.description.value = project?.description ?? '';

  const workForm = $('#work-form');
  clearForm(workForm);
  $('#submit-heading').textContent = isSubmitted ? 'Replace your submission' : 'Submit your work';
  $('#submit-button').textContent = isSubmitted ? 'Replace submission' : 'Submit project';
  $('#keep-file').textContent = isSubmitted ? `Leave empty to keep ${project.file_name}. ` : '';
  workForm.elements.project_link.value = project?.project_link ?? '';
  workForm.elements.file.required = !isSubmitted;
}

// Sends one action, then shows the task again as it is now.
async function send(data) {
  const { message } = await api(taskApi, data);
  await loadTask();
  showMessage(message);
}

async function showSimilar() {
  const text = $('#topic-form').elements.title.value.trim();
  const box = $('#similar');
  if (text.length < 3) {
    box.hidden = true;
    return;
  }
  const result = await api(`projects?q=${encodeURIComponent(text)}`);
  if (text !== $('#topic-form').elements.title.value.trim()) return;
  const projects = result.projects.filter((project) => project.title !== ownTitle);
  box.hidden = false;
  box.classList.toggle('free', projects.length === 0);
  $('p', box).textContent = projects.length === 0
    ? 'No similar projects. This topic looks free.'
    : 'Similar projects already exist:';
  fillList($('ul', box), 'similar-row', projects.slice(0, 5));
}

startPage(async (session) => {
  const file = $('#work-form').elements.file;
  file.dataset.maxMb = session.max_upload_mb;
  $('#max-size').textContent = session.max_upload_mb;
  await loadTask();

  let timer;
  $('#topic-form').elements.title.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => showSimilar().catch(() => {}), 250); // the server checks again when saving
  });
  onSubmit($('#topic-form'), send);
  onSubmit($('#work-form'), send);
  $('#release').addEventListener('click', () => {
    if (!confirm('Release this topic? Another student will be able to take it.')) return;
    send({ action: 'release_topic' }).catch((error) => showMessage(error.message, true));
  });
});
