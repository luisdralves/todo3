import type { Database } from 'bun:sqlite';
import { existsSync, copyFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { MAIN_BOARD_ID, DEMO_BOARD_ID, DEMO_USER_ID, DEMO_USER_EMAIL } from './constants';

type Migration = {
  version: number;
  up: (db: Database) => void;
};

const migrations: Migration[] = [
  {
    version: 1,
    up: db => {
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL
        )
      `);
      db.run(`
        CREATE TABLE IF NOT EXISTS sessions (
          sessionId TEXT PRIMARY KEY,
          userId TEXT NOT NULL,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      db.run(`
        CREATE TABLE IF NOT EXISTS lists (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          createdAt DATETIME NOT NULL
        )
      `);
      db.run(`
        CREATE TABLE IF NOT EXISTS items (
          id TEXT PRIMARY KEY,
          listId TEXT NOT NULL,
          label TEXT NOT NULL,
          checked BOOLEAN NOT NULL,
          FOREIGN KEY (listId) REFERENCES lists(id) ON DELETE CASCADE
        )
      `);
    },
  },
  {
    version: 2,
    up: db => {
      db.run(`
        CREATE TABLE IF NOT EXISTS boards (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL
        )
      `);
      db.run('INSERT OR IGNORE INTO boards (id, name) VALUES (?, ?)', [MAIN_BOARD_ID, 'Main']);
      db.run('INSERT OR IGNORE INTO boards (id, name) VALUES (?, ?)', [DEMO_BOARD_ID, 'Demo']);

      db.run('ALTER TABLE users ADD COLUMN boardId TEXT REFERENCES boards(id)');
      db.run('ALTER TABLE lists ADD COLUMN boardId TEXT REFERENCES boards(id)');

      db.run('UPDATE users SET boardId = ? WHERE boardId IS NULL', [MAIN_BOARD_ID]);
      db.run('UPDATE lists SET boardId = ? WHERE boardId IS NULL', [MAIN_BOARD_ID]);

      // password_hash is random junk, so normal login can never match it. The only way into the demo user is demo-login.
      db.run('INSERT INTO users (id, email, password_hash, boardId) VALUES (?, ?, ?, ?)', [
        DEMO_USER_ID,
        DEMO_USER_EMAIL,
        Bun.password.hashSync(randomUUID()),
        DEMO_BOARD_ID,
      ]);
    },
  },
];

export function migrate(db: Database, dbPath?: string) {
  const { user_version: current } = db.query('PRAGMA user_version').get() as { user_version: number };
  const pending = migrations.filter(m => m.version > current);

  if (pending.length === 0) return;

  const hasExistingTables =
    (db.query("SELECT COUNT(*) AS c FROM sqlite_master WHERE type = 'table'").get() as { c: number }).c > 0;

  if (dbPath && existsSync(dbPath) && hasExistingTables) {
    const backupPath = `${dbPath}.bak-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    copyFileSync(dbPath, backupPath);
    console.log(`DB backed up to ${backupPath} before migrating`);
  }

  for (const migration of pending) {
    db.transaction(() => {
      migration.up(db);
      db.run(`PRAGMA user_version = ${migration.version}`);
    })();
    console.log(`Applied migration ${migration.version}`);
  }
}
