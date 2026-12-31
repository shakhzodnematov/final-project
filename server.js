// Starts the website: npm start, then open http://localhost:3000
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const { Fail } = require('./lib/http');

const app = express();
app.disable('x-powered-by');
if (config.https) app.set('trust proxy', 1); // hosting services handle https in front of Node.js

// HTML, CSS, JavaScript and images are sent as they are.
app.use(express.static(path.join(__dirname, 'public')));

// The session remembers who is logged in. The browser keeps only a random number in a cookie.
app.use(session({
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: config.https },
}));

// Only our own pages can add this header, so another website cannot send a form
// in the name of a logged-in person.
app.use('/api', (req, res, next) => {
  if (req.method === 'POST' && req.get('X-Requested-With') !== 'fetch') {
    throw new Fail(403, 'This request did not come from the website.');
  }
  next();
});
app.use(express.urlencoded({ extended: true })); // small forms without a file

app.use('/api', require('./routes/public'));
app.use('/api', require('./routes/notifications'));
app.use('/api', require('./routes/student'));
app.use('/api', require('./routes/lecturer'));
app.use('/api', require('./routes/admin'));

app.use('/api', () => { throw new Fail(404, 'This address does not exist.'); });
app.use((req, res) => res.status(404).send('Page not found. <a href="/">Go to the home page</a>'));

// Every error of every route ends here. Express knows it by the four arguments.
app.use((error, req, res, next) => {
  if (error instanceof Fail) return res.status(error.status).json({ errors: error.errors });
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(422).json({ errors: [`Choose a file up to ${config.maxUploadMb} MB.`] });
  }
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ errors: ['This request is not correct.'] });
  if (error.name === 'MulterError') return res.status(400).json({ errors: ['The form could not be read.'] });

  console.error(error); // details stay in the terminal, not in the browser
  const isOffline = ['ECONNREFUSED', '3D000', '42P01', '28P01'].includes(error.code);
  res.status(500).json({ errors: [isOffline
    ? 'The database is not available. Start PostgreSQL, check .env and run: npm run setup'
    : 'Something went wrong on the server. Try again.'] });
});

app.listen(config.port, () => console.log(`Project Repository: http://localhost:${config.port}`));
