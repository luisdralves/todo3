import { db } from '.';

db.run(`
  CREATE TABLE IF NOT EXISTS sessions (
    sessionId TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  )
`);

export const sessionDTO = {
  createSession: (sessionId: string, userId: string) => {
    db.query('INSERT INTO sessions (sessionId, userId) VALUES ($sessionId, $userId)').run({
      $sessionId: sessionId,
      $userId: userId,
    });
  },
  isValidSession: (sessionId: string, userId: string): boolean => {
    const result = db.query('SELECT 1 FROM sessions WHERE sessionId = $sessionId AND userId = $userId').get({
      $sessionId: sessionId,
      $userId: userId,
    });
    return result !== null;
  },
  deleteSession: (sessionId: string, userId: string) => {
    db.query('DELETE FROM sessions WHERE sessionId = $sessionId AND userId = $userId').run({
      $sessionId: sessionId,
      $userId: userId,
    });
  },
};
