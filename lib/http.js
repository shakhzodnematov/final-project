// Small helpers for requests and answers.
const { all } = require('../db');

// throw new Fail(422, 'Message') stops a request. server.js sends the message to the browser.
class Fail extends Error {
  constructor(status, errors) {
    const list = [].concat(errors);
    super(list.join(' '));
    this.status = status;
    this.errors = list;
  }
}

// Stops the request when the list has at least one problem.
function failIfAny(errors) {
  if (errors.length > 0) throw new Fail(422, errors);
}

// A text value from a form, without spaces around it.
function input(req, name) {
  const value = req.body?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

// Passwords are read as typed.
function passwordInput(req, name) {
  const value = req.body?.[name];
  return typeof value === 'string' ? value : '';
}

// A value from the address, such as ?id=7
function param(req, name) {
  const value = req.query[name];
  return typeof value === 'string' ? value.trim() : '';
}

// Turns text into a row number. Anything else becomes 0, which no row has.
function toId(text) {
  return /^\d{1,9}$/.test(text) ? Number(text) : 0;
}

// Account tables. Table names cannot be $1 values, so they come only from this list.
const TABLES = { student: 'students', lecturer: 'lecturers', admin: 'admins' };

// The logged-in person: { role, id, name, first_name }, or null.
// The session remembers only the role and ID. The name comes from the database.
async function currentUser(req) {
  const login = req.session.user;
  if (!login) return null;
  const { role, id } = login;
  const [person] = role === 'admin'
    ? await all(`SELECT 'Admin' AS name, 'Admin' AS first_name FROM admins WHERE admin_id = $1`, [id])
    : await all(`SELECT first_name || ' ' || last_name AS name, first_name FROM ${TABLES[role]} WHERE ${role}_id = $1`, [id]);
  if (!person) {
    delete req.session.user; // the admin has deleted this account meanwhile
    return null;
  }
  return { role, id, ...person };
}

// Used before a route: router.get('/x', requireRole('student'), ...).
// Stops everybody else and puts the person into req.user.
function requireRole(...roles) {
  return async (req, res, next) => {
    req.user = await currentUser(req);
    if (!req.user) throw new Fail(401, 'Log in first.');
    if (!roles.includes(req.user.role)) throw new Fail(403, 'You do not have access to this page.');
    next();
  };
}

module.exports = { Fail, failIfAny, input, passwordInput, param, toId, TABLES, currentUser, requireRole };
