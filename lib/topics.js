// Topic comparison. "Weather App", "weather-app" and "My weather application"
// all become the same key, so the same idea cannot be registered twice.
const { all } = require('../db');

const GENERIC_WORDS = ['a', 'an', 'the', 'my', 'simple', 'online', 'app', 'apps', 'application',
  'project', 'site', 'website', 'web', 'system', 'platform'];

function topicWords(text) {
  const words = text.toLowerCase()
    .replace(/['’‘]/g, '')
    .replace(/(?<!\p{L})(\p{L})-(?=\p{L})/gu, '$1') // "e-commerce" counts as "ecommerce"
    .match(/[\p{L}\p{N}]+/gu) ?? [];
  const specific = words.filter((word) => !GENERIC_WORDS.includes(word));
  return [...new Set(specific.length > 0 ? specific : words)];
}

function topicKey(title) {
  return topicWords(title).sort().join(' ');
}

// Returns title and description only: names, files and scores are never public.
async function searchProjects(text) {
  const words = topicWords(text).slice(0, 8);
  if (words.length === 0) {
    if (text.trim() !== '') return []; // only symbols, nothing to look for
    return all('SELECT title, description FROM projects ORDER BY project_id DESC LIMIT 200');
  }

  // Every word must appear; projects with the words in the title come first.
  // ILIKE is LIKE that ignores capital letters. % means "any text".
  const patterns = words.map((word) => `%${word}%`);
  const inTitle = words.map((_, i) => `(REPLACE(title, '-', '') ILIKE $${i + 1})`);
  const inText = words.map((_, i) => `(REPLACE(description, '-', '') ILIKE $${i + 1})`);
  const conditions = words.map((_, i) => `(${inTitle[i]} OR ${inText[i]})`);
  const order = inTitle.map((condition) => `${condition}::int`);
  return all(`SELECT title, description FROM projects
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${order.join(' + ')} DESC, project_id DESC LIMIT 200`, patterns);
}

// Checks the title and description of a topic. Returns a list of problems.
function topicErrors(title, description) {
  const errors = [];
  if (title.length < 3 || title.length > 150 || topicKey(title) === '') {
    errors.push('Enter a project title between 3 and 150 characters.');
  }
  if (description.length < 20 || description.length > 2000) {
    errors.push('Describe the project in 20 to 2000 characters.');
  }
  return errors;
}

module.exports = { topicKey, topicErrors, searchProjects };
