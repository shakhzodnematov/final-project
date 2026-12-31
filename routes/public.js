// Pages that work without logging in: search, login and passwords.
const express = require('express');
const config = require('../config');
const { query, all, one } = require('../db');
const { Fail, failIfAny, input, passwordInput, param, TABLES, currentUser } = require('../lib/http');
const { hashPassword, isCorrectPassword, passwordErrors } = require('../lib/passwords');
const { countUnread } = require('../lib/notifications');
const { searchProjects } = require('../lib/topics');
const { readForm } = require('../lib/uploads');

const router = express.Router();

// Finds an account by ID. Capital letters do not matter: s001 is S001.
async function findAccount(roles, id) {
  for (const role of roles) {
    const account = await one(`SELECT ${role}_id AS id, password_hash FROM ${TABLES[role]}
      WHERE LOWER(${role}_id) = LOWER($1)`, [id]);
    if (account) return { role, ...account };
  }
  return null;
}

// Who is logged in, plus a few settings every page needs.
router.get('/session', async (req, res) => {
  const user = await currentUser(req);
  const [{ today }] = await all('SELECT CURRENT_DATE AS today');
  res.json({
    user,
    unread: user ? await countUnread(user) : 0,
    default_password: Boolean(user && req.session.defaultPassword),
    support_email: config.supportEmail,
    support_phone: config.supportPhone,
    max_upload_mb: config.maxUploadMb,
    today,
  });
});

// The public list, or a search: /api/projects?q=weather
router.get('/projects', async (req, res) => {
  res.json({ projects: await searchProjects(param(req, 'q').slice(0, 150)) });
});

// One form for everyone: the ID decides which kind of account it is.
router.post('/login', readForm, async (req, res) => {
  const password = passwordInput(req, 'password');
  const account = await findAccount(['student', 'lecturer', 'admin'], input(req, 'user_id'));
  if (!account || !await isCorrectPassword(password, account.password_hash)) {
    throw new Fail(422, 'The ID or password is not correct. Check both and try again.');
  }
  // A new session number after login, so an old one cannot be reused.
  req.session.regenerate((error) => {
    if (error) throw error;
    req.session.user = { role: account.role, id: account.id };
    req.session.defaultPassword = account.role !== 'admin' && password === config.defaultPassword;
    res.json({ role: account.role });
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({}));
});

// action=change: a logged-in person confirms the current password.
// action=forgot: a person sets a new password with the ID only.
router.post('/password', readForm, async (req, res) => {
  const isForgot = input(req, 'action') === 'forgot';
  const user = isForgot ? null : await currentUser(req);
  if (!isForgot && !user) throw new Fail(401, 'Log in first.');

  const password = passwordInput(req, 'password');
  const errors = passwordErrors(password, passwordInput(req, 'password_repeat'));
  const account = await findAccount(['student', 'lecturer'], isForgot ? input(req, 'user_id') : user.id);
  if (!account) {
    errors.push('No student or lecturer has this ID. Check it and try again.');
  } else if (!isForgot && !await isCorrectPassword(passwordInput(req, 'current_password'), account.password_hash)) {
    errors.push('The current password is not correct.');
  }
  failIfAny(errors);

  const { role, id } = account;
  const hash = await hashPassword(password);
  if (isForgot && config.approveForgottenPasswords) {
    // UNIQUE keeps one open request per account; the first one stays.
    await query(`INSERT INTO password_requests (${role}_id, password_hash) VALUES ($1, $2)
      ON CONFLICT DO NOTHING`, [id, hash]);
    return res.json({ message: 'Request sent. The new password works after the university office approves it.' });
  }

  await query(`UPDATE ${TABLES[role]} SET password_hash = $1 WHERE ${role}_id = $2`, [hash, id]);
  await query(`DELETE FROM password_requests WHERE ${role}_id = $1`, [id]);
  req.session.defaultPassword = false;
  res.json({ message: isForgot ? 'New password saved. Log in with it now.' : 'Password changed.' });
});

module.exports = router;
