// Functions that every page uses. Loaded before the page's own script.

// The folder that holds index.html. Pages in subfolders use it too.
const ROOT = new URL('../', document.currentScript.src).href;

// Short names for finding elements.
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/* ---------- Talking to the server ---------- */

// api('projects')            asks for data (GET)
// api('login', { id: 1 })    sends data to save (POST)
// The server answers with JSON. If it reports errors, this function throws them.
async function api(path, data) {
  const options = {};
  if (data) {
    options.method = 'POST';
    options.headers = { 'X-Requested-With': 'fetch' };
    options.body = data instanceof FormData ? data : new URLSearchParams(data);
  }

  let response;
  let result;
  try {
    response = await fetch(`${ROOT}api/${path}`, options);
    result = await response.json();
  } catch {
    throw new Error('The server did not answer. Check your connection and try again.');
  }
  if (response.status === 401) location.href = `${ROOT}login.html`;
  if (!response.ok) throw new Error(result.errors.join('\n'));
  return result;
}

/* ---------- Putting data into HTML ---------- */

// Fills an element with the values of an object:
//   <b data-text="title"></b>          gets data.title as its text
//   <a data-href="link"></a>           gets data.link as its address
//   <p data-show="feedback"></p>       is visible only when data.feedback has a value
// textContent never runs HTML, so text typed by users is always safe.
function fill(element, data) {
  $$('[data-text]', element).forEach((el) => { el.textContent = data[el.dataset.text] ?? ''; });
  $$('[data-href]', element).forEach((el) => { el.href = data[el.dataset.href] ?? '#'; });
  $$('[data-show]', element).forEach((el) => { el.hidden = !data[el.dataset.show]; });
}

// Copies a <template> once for each row and puts the copies into the list.
// addMore(copy, row) is optional, for things that fill() cannot do.
function fillList(list, templateId, rows, addMore) {
  const template = document.getElementById(templateId);
  const copies = rows.map((row) => {
    const copy = template.content.firstElementChild.cloneNode(true);
    fill(copy, row);
    if (addMore) addMore(copy, row);
    return copy;
  });
  list.replaceChildren(...copies);
}

// "2026-11-07 10:20:00" becomes "7 Nov 2026"
function showDate(text, withTime = false) {
  const date = new Date(text.includes(' ') ? text.replace(' ', 'T') : `${text}T00:00`);
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  if (withTime) Object.assign(options, { hour: '2-digit', minute: '2-digit' });
  return date.toLocaleString('en-GB', options);
}

// Shows how far a project is: Not started, Topic reserved, Submitted or Graded.
function showStatus(badge, project, dueDate) {
  let text = 'Not started';
  let look = '';
  if (project?.score != null) {
    text = `Graded ${project.score}/100`;
    look = 'graded';
  } else if (project?.submission_date) {
    text = project.submission_date.slice(0, 10) > dueDate ? 'Submitted late' : 'Submitted';
    look = 'submitted';
  } else if (project?.project_id) {
    text = 'Topic reserved';
    look = 'reserved';
  }
  badge.textContent = text;
  badge.className = `badge ${look}`;
}

/* ---------- Messages and moving between pages ---------- */

function showMessage(text, isError = false) {
  const box = $('#message');
  box.textContent = text;
  box.className = `notice ${isError ? 'error' : 'success'}`;
  box.hidden = text === '';
  if (text) window.scrollTo({ top: 0 });
}

// Opens another page and shows the message there.
function goTo(path, message = '') {
  if (message) sessionStorage.setItem('message', message);
  location.href = ROOT + path;
}

// The value after ? in the address: for task.html?id=7, getParam('id') is "7".
function getParam(name) {
  return new URLSearchParams(location.search).get(name) ?? '';
}

/* ---------- Starting a page ---------- */

// Every page script calls startPage(load). It finds out who is logged in, sends
// visitors away from pages that are not theirs, draws the menu and runs load().
// <body data-role="student"> says who may see the page.
async function startPage(load) {
  try {
    const session = await api('session');
    const allowed = document.body.dataset.role?.split(' ');
    if (allowed && !session.user) return goTo('login.html');
    if (allowed && !allowed.includes(session.user.role)) return goTo(`${session.user.role}/index.html`);

    drawLayout(session);
    showMessage(sessionStorage.getItem('message') ?? '');
    sessionStorage.removeItem('message');
    await load(session);
    $('main').hidden = false;
  } catch (error) {
    showMessage(error.message, true);
  }
}
