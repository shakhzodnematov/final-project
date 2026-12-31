// The connection to PostgreSQL.
const { Pool, types } = require('pg');
const config = require('./config');

// Dates stay simple text ("2026-12-31 20:45:00") and counts become numbers,
// so they can go into JSON as they are.
const DATE = 1082, TIMESTAMP = 1114, BIGINT = 20, NUMERIC = 1700;
types.setTypeParser(DATE, (text) => text);
types.setTypeParser(TIMESTAMP, (text) => text);
types.setTypeParser(BIGINT, Number);
types.setTypeParser(NUMERIC, Number);

// A pool keeps a few connections open and lends them to the queries.
const pool = new Pool({ ...config.database, options: `-c timezone=${config.timezone}` });
pool.on('error', (error) => console.error('Database connection lost:', error.message));

// Runs one SQL query. The values travel separately ($1, $2 ...), so user input
// can never change the SQL text.
function query(sql, values = []) {
  return pool.query(sql, values);
}

// All rows, or only the first row (undefined when nothing is found).
async function all(sql, values) {
  return (await query(sql, values)).rows;
}
async function one(sql, values) {
  return (await query(sql, values)).rows[0];
}

// Runs several queries as one unit: all of them are saved, or none.
// work(run) uses run(sql, values) in place of query().
async function transaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work((sql, values = []) => client.query(sql, values));
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// PostgreSQL error codes we expect and explain to the user
const DUPLICATE = '23505'; // a UNIQUE value already exists
const STILL_USED = '23503'; // other rows still point to this row

module.exports = { pool, query, all, one, transaction, DUPLICATE, STILL_USED };
