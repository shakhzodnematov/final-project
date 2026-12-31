// Uploaded files. They are saved outside public/ under a random name.
const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const multer = require('multer');
const config = require('../config');
const { Fail } = require('./http');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const UPLOAD_TYPES = ['zip', 'rar', '7z', 'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'png', 'jpg', 'jpeg'];

const typeOf = (name) => path.extname(name).slice(1).toLowerCase();

// multer reads forms that contain a file. The file waits in memory until every
// other field is checked, so a refused form leaves nothing on the disk.
const reader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8'); // names such as "loyiha é.pdf"
    if (!UPLOAD_TYPES.includes(typeOf(file.originalname))) {
      done(new Fail(422, `This file type is not accepted. Use ${UPLOAD_TYPES.join(', ')}.`));
    } else if (file.originalname.length > 255) {
      done(new Fail(422, 'The file name is too long. Rename the file and try again.'));
    } else {
      done(null, true);
    }
  },
});

// Saves a checked file and returns its new random name.
async function storeUpload(file) {
  const name = `${crypto.randomBytes(16).toString('hex')}.${typeOf(file.originalname)}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return name;
}

async function deleteUpload(name) {
  // The demo file is shared by all sample projects, so it is never removed.
  if (name && name !== 'demo-submission.txt') {
    await fs.rm(path.join(UPLOAD_DIR, path.basename(name)), { force: true });
  }
}

module.exports = {
  UPLOAD_DIR,
  readForm: reader.none(), // a form without a file
  readFormWithFile: reader.single('file'),
  storeUpload,
  deleteUpload,
};
