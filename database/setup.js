// Creates the database, its tables and the sample records: npm run setup
// It never changes a database that already has tables.
const fs = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');
const config = require('../config');

const readSql = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');

async function connect(database) {
  const client = new Client({ ...config.database, database, options: `-c timezone=${config.timezone}` });
  await client.connect();
  return client;
}

async function setup() {
  const name = config.database.database;

  // Online services create the database for you, so first try to open it.
  let client;
  try {
    client = await connect(name);
  } catch (error) {
    if (error.code !== '3D000') throw error; // 3D000: this database does not exist
    const server = await connect('postgres');
    await server.query(`CREATE DATABASE ${server.escapeIdentifier(name)}`);
    await server.end();
    console.log(`Database ${name} created.`);
    client = await connect(name);
  }

  try {
    const { rows: [{ exists }] } = await client.query(`SELECT to_regclass('students') IS NOT NULL AS exists`);
    if (exists) {
      console.log(`Database ${name} already has tables. Nothing was changed.`);
      return;
    }
    await client.query('BEGIN');
    await client.query(readSql('schema.sql'));
    await client.query(readSql('sample-data.sql'));
    await client.query('COMMIT');
    console.log('Tables and sample records are ready. Start the website with: npm start');
  } finally {
    await client.end();
  }
}

setup().catch((error) => {
  console.error('Setup failed:', error.message || error.code);
  console.error('Check that PostgreSQL is running and that .env has the right user and password.');
  process.exit(1);
});
