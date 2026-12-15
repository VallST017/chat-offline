import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { INITIAL_CONTACTS, INITIAL_MESSAGES } from '../data/mockData';

const DB_NAME = 'chat_offline.db';
let dbPromise = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbPromise;
}

function mapContactRow(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    avatarColor: row.avatar_color,
    lastSeen: row.last_seen,
  };
}

function mapMessageRow(row) {
  return {
    id: row.id,
    contactId: row.contact_id,
    sender: row.sender,
    text: row.text,
    createdAt: row.created_at,
    status: row.status,
  };
}

async function seedInitialData(executor) {
  for (const c of INITIAL_CONTACTS) {
    await executor.runAsync(
      `INSERT OR IGNORE INTO contacts (id, name, role, avatar_color, last_seen)
       VALUES (?, ?, ?, ?, ?)`,
      [c.id, c.name, c.role, c.avatarColor, c.lastSeen]
    );
  }

  for (const m of INITIAL_MESSAGES) {
    await executor.runAsync(
      `INSERT OR IGNORE INTO messages (id, contact_id, sender, text, created_at, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [m.id, m.contactId, m.sender, m.text, m.createdAt, m.status]
    );
  }

  await executor.runAsync(
    'INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)',
    ['seeded_v1', '1']
  );
}

export async function initDatabase() {
  const db = await getDb();

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      last_seen TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      contact_id TEXT NOT NULL,
      sender TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      FOREIGN KEY (contact_id) REFERENCES contacts (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_contact_time
      ON messages (contact_id, created_at);
  `);

  const seededMeta = await db.getFirstAsync(
    'SELECT value FROM app_meta WHERE key = ?',
    ['seeded_v1']
  );

  if (!seededMeta) {
    if (Platform.OS === 'web') {
      await db.withTransactionAsync(() => seedInitialData(db));
    } else {
      await db.withExclusiveTransactionAsync((txn) => seedInitialData(txn));
    }
  }

  const [contacts, messages] = await Promise.all([
    getAllContacts(),
    getAllMessages(),
  ]);

  return { contacts, messages };
}

export async function getAllContacts() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT * FROM contacts');
  return rows.map(mapContactRow);
}

export async function getAllMessages() {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM messages ORDER BY created_at ASC'
  );
  return rows.map(mapMessageRow);
}

export async function insertContact(contact) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO contacts (id, name, role, avatar_color, last_seen)
     VALUES (?, ?, ?, ?, ?)`,
    [
      contact.id,
      contact.name,
      contact.role,
      contact.avatarColor,
      contact.lastSeen,
    ]
  );
  return contact;
}

export async function insertMessage(message) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO messages (id, contact_id, sender, text, created_at, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      message.id,
      message.contactId,
      message.sender,
      message.text,
      message.createdAt,
      message.status,
    ]
  );
  return message;
}

export async function getPendingMessages() {
  const db = await getDb();
  const rows = await db.getAllAsync(
    "SELECT * FROM messages WHERE sender = 'me' AND status = 'pending' ORDER BY created_at ASC"
  );
  return rows.map(mapMessageRow);
}

export async function updateMessageStatus(messageId, status) {
  const db = await getDb();
  await db.runAsync('UPDATE messages SET status = ? WHERE id = ?', [
    status,
    messageId,
  ]);
}
