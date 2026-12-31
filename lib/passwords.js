// Passwords are never stored. Only a hash is saved: text that can be checked
// but not turned back into the password. scrypt is built into Node.js.
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

// The random salt gives two people with the same password different hashes.
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

async function isCorrectPassword(password, saved) {
  const [salt, hash] = saved.split(':');
  const expected = Buffer.from(hash, 'hex');
  return crypto.timingSafeEqual(await scrypt(password, salt, 64), expected);
}

// Checks a new password that was typed twice. Returns a list of problems.
function passwordErrors(password, repeat) {
  if (password.length < 8 || password.length > 72) return ['Use a password of 8 to 72 characters.'];
  return password === repeat ? [] : ['The two passwords do not match.'];
}

module.exports = { hashPassword, isCorrectPassword, passwordErrors };
