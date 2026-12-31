// Site settings. Private values come from the file .env (see .env.example).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const env = process.env;

module.exports = {
  port: Number(env.PORT) || 3000,
  https: env.HTTPS === 'true',
  sessionSecret: env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),

  database: {
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 5432,
    database: env.DB_NAME || 'foundation_project_repository',
    user: env.DB_USER || os.userInfo().username, // the Homebrew default
    password: env.DB_PASSWORD || undefined,
    ssl: env.DB_SSL === 'true',
  },
  timezone: 'Asia/Kuala_Lumpur',

  // Shown in the footer. Replace with your real contacts.
  supportEmail: 'support@projectrepository.example',
  supportPhone: '+60 00 000 0000',

  // Choices in the Program list when the admin adds a student
  programs: ['Foundation in Computing', 'Foundation in Arts', 'Foundation in Science'],

  // Every new student and lecturer starts with this password.
  defaultPassword: '1234',

  // false: a new password from the Forgot password page works at once.
  // true: it works only after the admin approves it. Without approval, anyone
  // who knows an ID can take over that account, so use true on a public website.
  approveForgottenPasswords: env.APPROVE_FORGOTTEN_PASSWORDS === 'true',

  maxUploadMb: 20,
};
