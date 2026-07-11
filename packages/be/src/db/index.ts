import { Database } from 'bun:sqlite';
import { migrate } from './migrate';

const dbPath = process.env.DB_PATH ?? 'db.sqlite';

export const db = new Database(dbPath);
db.run('PRAGMA foreign_keys = ON;');

migrate(db, dbPath);
