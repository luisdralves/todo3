import { randomUUID } from 'crypto';
import { db } from '.';
import { MAIN_BOARD_ID } from './constants';

type User = {
  id: string;
  email: string;
  password_hash: string;
};

type UserWithoutId = Omit<User, 'id' | 'password_hash'> & {
  password: string;
};

export const userDTO = {
  findUserByEmail: (email: string) => {
    const query = db.query('SELECT * FROM users WHERE email = $email');
    return query.get({ $email: email }) as User | null;
  },
  findBoardId: (userId: string) => {
    const result = db.query('SELECT boardId FROM users WHERE id = $id').get({ $id: userId }) as {
      boardId: string;
    } | null;
    return result?.boardId ?? null;
  },
  createUser: async (user: UserWithoutId) => {
    const password_hash = await Bun.password.hash(user.password);

    try {
      const query = db.query(
        'INSERT INTO users (id, email, password_hash, boardId) VALUES ($id, $email, $password_hash, $boardId) RETURNING *',
      );

      return query.get({
        $id: randomUUID(),
        $email: user.email,
        $password_hash: password_hash,
        $boardId: MAIN_BOARD_ID,
      }) as User;
    } catch (error) {
      return null;
    }
  },
  verifyPassword: async (password: string, hash: string) => {
    return await Bun.password.verify(password, hash);
  },
};
