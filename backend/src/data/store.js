import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db.json');

let data = { users: [], charges: [], webhookEvents: [] };

function load() {
  if (!fs.existsSync(DB_FILE)) {
    save();
    return;
  }
  try {
    data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    console.error('Error reading db file, returning empty store', e);
  }
}

export function save() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error writing to db file', e);
  }
}

// Load initially
load();

export const store = {
  get users() {
    load();
    return data.users;
  },
  get charges() {
    load();
    return data.charges;
  },
  get webhookEvents() {
    load();
    return data.webhookEvents;
  },
  save
};