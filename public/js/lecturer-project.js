// Lecturer: open one student project and grade it.

const projectApi = `lecturer-project?id=${encodeURIComponent(getParam('id'))}`;

async function loadProject() {
  const { project } = await api(projectApi);
  document.title = `${project.title} | Project Repository`;
  fill($('main'), project);
  $('#due').textContent = showDate(project.due_date);
  showStatus($('#status'), project, project.due_date);

  $('#back').textContent = project.own_course ? `Back to ${project.course}` : 'Back to dashboard';
  $('#back').href = project.own_course ? `course.html?id=${project.course_id}` : 'index.html';
  $('#email').href = `mailto:${project.email}`;
  $('#project-file').href = `${ROOT}api/download?id=${project.project_id}`;
  if (project.submission_date) $('#submitted-on').textContent = showDate(project.submission_date);

  $('#not-submitted').hidden = Boolean(project.submission_date);
  $('#grade-form').hidden = !project.submission_date;
  $('#grade-form').elements.score.value = project.score ?? '';
  $('#grade-form').elements.feedback.value = project.feedback ?? '';
}

startPage(async () => {
  await loadProject();
  onSubmit($('#grade-form'), async (data) => {
    const { message } = await api(projectApi, data);
    await loadProject();
    showMessage(message);
  });
});
