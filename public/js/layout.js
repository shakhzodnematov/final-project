// Draws the menu and the footer, so they are written in one place for all pages.

const MENUS = {
  student: [
    ['student/index.html', 'Dashboard'],
    ['student/courses.html', 'Courses'],
    ['notifications.html', 'Notifications'],
  ],
  lecturer: [
    ['lecturer/index.html', 'Dashboard'],
    ['notifications.html', 'Notifications'],
  ],
  admin: [
    ['admin/index.html', 'Dashboard'],
    ['admin/people.html?role=student', 'Students'],
    ['admin/people.html?role=lecturer', 'Lecturers'],
    ['admin/courses.html', 'Courses'],
  ],
};

function createLink(path, text, className = '') {
  const link = document.createElement('a');
  link.href = path.startsWith('#') ? path : ROOT + path;
  link.textContent = text;
  link.className = className;
  return link;
}

function drawLayout(session) {
  const isSidebar = document.body.classList.contains('with-sidebar');

  $('#header').innerHTML = `
    <div class="wrap bar">
      <a class="logo" href="${ROOT}index.html">
        <img src="${ROOT}images/logo.svg" alt="" width="36" height="36">
        <span>Project Repository</span>
      </a>
      <button class="menu-button" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Main"></nav>
    </div>`;

  if (isSidebar) drawSideMenu(session);
  else drawTopMenu(session);
  drawFooter(session);

  $('.menu-button').addEventListener('click', () => {
    const isOpen = $('#menu').classList.toggle('open');
    $('.menu-button').setAttribute('aria-expanded', isOpen);
  });
  if (session.user && session.user.role !== 'admin') watchNotifications(session.unread);
}

// The menu at the top: home page, login and forgot password.
function drawTopMenu({ user }) {
  const menu = $('#menu');
  if (document.body.dataset.page === 'home') {
    menu.append(createLink('#projects', 'Projects'), createLink('#qa', 'QA'));
    menu.addEventListener('click', () => menu.classList.remove('open'));
  }
  if (!user) {
    menu.append(createLink('login.html', 'Log in', 'button'));
    return;
  }
  if (user.role !== 'admin') menu.append(createLink('notifications.html', 'Notifications'));

  // A circle with the first letter of the name opens the profile.
  const avatar = createLink(`${user.role}/index.html`, user.name[0].toUpperCase(), 'avatar');
  avatar.title = user.name;
  avatar.setAttribute('aria-label', `Open your profile, ${user.name}`);
  menu.append(avatar);
}

// The menu on the left: all pages after logging in.
function drawSideMenu({ user, default_password: hasDefaultPassword }) {
  const menu = $('#menu');
  const links = MENUS[user.role].map(([path, text]) => createLink(path, text));

  // Pages without their own link, such as one project, belong to a parent link.
  const here = location.href.replace('person.html', 'people.html');
  const current = links.find((link) => here.startsWith(link.href)) ?? links[0];
  current.setAttribute('aria-current', 'true');

  const account = document.createElement('p');
  account.className = 'account';
  const name = document.createElement('strong');
  name.textContent = user.name;
  account.append(name, user.role === 'admin' ? 'University office' : `${user.role === 'student' ? 'Student' : 'Lecturer'}, ${user.id}`);
  menu.append(...links, account);
  if (user.role !== 'admin') menu.append(createLink('change-password.html', 'Change password'));

  const logOut = document.createElement('button');
  logOut.className = 'button quiet';
  logOut.textContent = 'Log out';
  logOut.addEventListener('click', async () => {
    await api('logout', { action: 'logout' });
    goTo('index.html');
  });
  menu.append(logOut);

  $('#password-reminder')?.remove();
  if (hasDefaultPassword) {
    const reminder = document.createElement('p');
    reminder.id = 'password-reminder';
    reminder.className = 'notice reminder';
    reminder.append('You still use the starting password. ',
      createLink('change-password.html', 'Choose your own password'), ' so nobody else can log in as you.');
    $('#message').before(reminder);
  }
}

function drawFooter({ support_email: email, support_phone: phone }) {
  $('#footer').innerHTML = `
    <div class="wrap footer-grid">
      <div>
        <strong>Project Repository</strong>
        <p>One place for every student project, so no topic is done twice.</p>
        <p>Albukhary International University</p>
      </div>
      <div>
        <strong>Support</strong>
        <ul>
          <li><a id="support-email"></a></li>
          <li><a id="support-phone"></a></li>
          <li><a id="support-whatsapp" target="_blank" rel="noopener">Message us on WhatsApp</a></li>
        </ul>
      </div>
    </div>`;
  const digits = phone.replace(/\D/g, '');
  $('#support-email').textContent = email;
  $('#support-email').href = `mailto:${email}`;
  $('#support-phone').textContent = phone;
  $('#support-phone').href = `tel:+${digits}`;
  $('#support-whatsapp').href = `https://wa.me/${digits}`;
}

/* ---------- Number of unread notifications ---------- */

function showUnread(count) {
  const badge = $('#unread');
  badge.textContent = count;
  badge.hidden = count === 0;
}

// Shows the number now and asks again every 30 seconds.
function watchNotifications(count) {
  const badge = document.createElement('span');
  badge.id = 'unread';
  badge.className = 'count';
  $$('#menu a').find((link) => link.textContent === 'Notifications').append(badge);
  showUnread(count);

  setInterval(async () => {
    if (document.hidden) return;
    try {
      showUnread((await api('session')).unread);
    } catch {
      // No connection: keep the last number.
    }
  }, 30000);
}
