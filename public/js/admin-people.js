// Admin: the list of students (?role=student) or lecturers (?role=lecturer).

const role = getParam('role') === 'lecturer' ? 'lecturer' : 'student';
const isStudent = role === 'student';

async function loadPeople() {
  const text = $('#q').value.trim();
  const { people } = await api(`admin-people?role=${role}&q=${encodeURIComponent(text)}`);
  $('#empty').hidden = people.length > 0;
  $('#empty').textContent = text ? 'Nobody matches this search. Check the spelling.' : 'No accounts yet.';
  $('table').hidden = people.length === 0;

  fillList($('tbody'), 'person-row', people, (row, person) => {
    $('.courses', row).textContent = person.courses ?? 'None';
    $('.program', row).hidden = !isStudent;
    $('.edit', row).href = `person.html?role=${role}&id=${encodeURIComponent(person.id)}`;
    const button = $('button', row);
    button.setAttribute('aria-label', `Delete ${person.id}`);
    button.addEventListener('click', () => deletePerson(person));
  });
}

async function deletePerson(person) {
  if (!confirm(`Delete the account ${person.id}? This cannot be undone.`)) return;
  try {
    const { message } = await api('admin-people', { action: 'delete', role, id: person.id });
    await loadPeople();
    showMessage(message);
  } catch (error) {
    showMessage(error.message, true);
  }
}

startPage(async () => {
  const heading = isStudent ? 'Students' : 'Lecturers';
  document.title = `${heading} | Project Repository`;
  $('h1').textContent = heading;
  $('#add').textContent = `Add ${role}`;
  $('#add').href = `person.html?role=${role}`;
  $('#program-heading').hidden = !isStudent;
  await loadPeople();

  let timer;
  $('#q').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => loadPeople().catch((error) => showMessage(error.message, true)), 250);
  });
});
