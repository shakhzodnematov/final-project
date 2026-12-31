// Home page: the list of projects and the live search.

const SHORT_LIST = 8; // how many projects are shown before "Show all"
let showAll = false;
let total = 0;

async function searchProjects() {
  const text = $('#q').value.trim();
  const { projects } = await api(`projects?q=${encodeURIComponent(text)}`);
  if (text !== $('#q').value.trim()) return; // the person has typed more meanwhile

  const isShort = text === '' && !showAll && projects.length > SHORT_LIST;
  fillList($('#project-list'), 'project-row', isShort ? projects.slice(0, SHORT_LIST) : projects);
  $('#show-all').hidden = !isShort;
  if (text === '') total = projects.length;
  showResult(text, projects.length);
  return projects;
}

function showResult(text, count) {
  const result = $('#result');
  result.className = 'result';
  if (text === '') {
    result.textContent = `${total} projects are registered.`;
  } else if (count === 0) {
    result.classList.add('free');
    result.textContent = `Nothing matches “${text}”. This topic is free.`;
  } else {
    result.classList.add('taken');
    result.textContent = count === 1
      ? `1 project matches “${text}”. Read it before you decide.`
      : `${count} projects match “${text}”. Read them before you decide.`;
  }
}

function trySearch() {
  searchProjects().catch((error) => { $('#result').textContent = error.message; });
}

startPage(async (session) => {
  $('#login-link').hidden = session.user !== null;

  const projects = await searchProjects();
  $('#show-all').textContent = `Show all ${total} projects`;
  // The newest titles go on the folders in the picture, the newest at the front.
  $$('.folder:not(.yours) span').reverse().forEach((folder, i) => {
    folder.textContent = projects[i]?.title ?? '';
  });

  let timer;
  $('#q').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(trySearch, 250); // wait until the typing stops
  });
  $('#search').addEventListener('submit', (event) => {
    event.preventDefault();
    trySearch();
  });
  $('#show-all').addEventListener('click', () => {
    showAll = true;
    trySearch();
  });
});
