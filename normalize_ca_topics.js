/**
 * normalize_ca_topics.js
 * Organizes all Current Affairs items across current_affairs_db.js, ca_db_extracted.json,
 * notes_data.js, and data.js under the 12 canonical primary fields while preserving
 * granular specificity in `item.subtopic`.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { normalizeCaItem } = require('./ca_topic_taxonomy');

function normalizeDbMap(dbMap) {
  const out = {};
  for (const [month, items] of Object.entries(dbMap || {})) {
    out[month] = Array.isArray(items) ? items.map(normalizeCaItem) : items;
  }
  return out;
}

function writeSynced(relPath, content) {
  fs.writeFileSync(path.join(__dirname, relPath), content, 'utf8');
  for (const dir of ['public', 'www']) {
    const target = path.join(__dirname, dir, relPath);
    if (fs.existsSync(path.dirname(target))) {
      fs.writeFileSync(target, content, 'utf8');
    }
  }
}

// 1. current_affairs_db.js
const caCtx = { window: {} };
vm.createContext(caCtx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'current_affairs_db.js'), 'utf8'), caCtx);
const normalizedCaDb = normalizeDbMap(caCtx.window.CURRENT_AFFAIRS_DB);
writeSynced('current_affairs_db.js', `window.CURRENT_AFFAIRS_DB = ${JSON.stringify(normalizedCaDb, null, 2)};\n`);
console.log('Normalized current_affairs_db.js (+ public/www)');

// 2. ca_db_extracted.json
writeSynced('ca_db_extracted.json', JSON.stringify(normalizedCaDb, null, 2) + '\n');
console.log('Normalized ca_db_extracted.json (+ public/www)');

// 3. notes_data.js (preserve NOTES_DATABASE and module exports)
const notesDataPath = path.join(__dirname, 'notes_data.js');
const notesRaw = fs.readFileSync(notesDataPath, 'utf8');
const notesSplitIdx = notesRaw.indexOf('\nconst NOTES_DATABASE');
if (notesSplitIdx === -1) {
  throw new Error('Could not locate const NOTES_DATABASE in notes_data.js');
}
const updatedNotesData = `let CURRENT_AFFAIRS_DB = ${JSON.stringify(normalizedCaDb, null, 2)};\n` + notesRaw.slice(notesSplitIdx);
writeSynced('notes_data.js', updatedNotesData);
console.log('Normalized notes_data.js (+ public/www)');

// 4. data.js (preserve MILITARY_EXERCISES_LIVE, CURRENT_AFFAIRS_ARCHIVE, CBT_EXAMS_DATABASE, etc.)
const dataPath = path.join(__dirname, 'data.js');
const dataRaw = fs.readFileSync(dataPath, 'utf8');
const liveMarker = 'let CURRENT_AFFAIRS_LIVE =';
const archMarker = 'let CURRENT_AFFAIRS_ARCHIVE =';
const liveStart = dataRaw.indexOf(liveMarker);
const archStart = dataRaw.indexOf(archMarker);
if (liveStart === -1 || archStart === -1 || archStart <= liveStart) {
  throw new Error('Could not locate CURRENT_AFFAIRS_LIVE / CURRENT_AFFAIRS_ARCHIVE in data.js');
}
const updatedDataJs =
  dataRaw.slice(0, liveStart) +
  `let CURRENT_AFFAIRS_LIVE = ${JSON.stringify(normalizedCaDb, null, 2)};\n\n` +
  dataRaw.slice(archStart);
writeSynced('data.js', updatedDataJs);
console.log('Normalized data.js (+ public/www)');
