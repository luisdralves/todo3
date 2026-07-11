import { db } from '.';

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
  deleteUserSessions: (userId: string) => {
    db.query('DELETE FROM sessions WHERE userId = $userId').run({ $userId: userId });
  },
};
