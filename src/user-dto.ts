import { Database } from 'bun:sqlite';
import { randomUUID } from 'crypto';

type User = {
  id: string,
  email: string,
  password_hash: string,
}

type UserWithoutId = Omit<User, 'id' | 'password_hash'> & {
  password: string,
}

const db = new Database('db.sqlite');

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  )
`);

export const userDTO = {
  findUserByEmail: (email: string) => {
    const query = db.query('SELECT * FROM users WHERE email = $email');
    return query.get({ $email: email }) as User | null;
  },
  createUser: async (user: UserWithoutId) => {
    const password_hash = await Bun.password.hash(user.password);
    
    try {
      const query = db.query(
        'INSERT INTO users (id, email, password_hash) VALUES ($id, $email, $password_hash) RETURNING *'
      );
      
      return query.get({
        $id: randomUUID(),
        $email: user.email,
        $password_hash: password_hash,
      }) as User;
    } catch (error) {
      return null;
    }
  },
  verifyPassword: async (password: string, hash: string) => {
    return await Bun.password.verify(password, hash);
  }
}
