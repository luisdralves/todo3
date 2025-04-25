import { t, type Static } from 'elysia';
import { userDTO } from '../db/user-dto';
import { randomUUID } from 'node:crypto';
import type { ElysiaWS } from 'elysia/dist/ws';

export const loginBody = t.Object({
  action: t.Literal('login'),
  email: t.String(),
  password: t.String(),
});

export type LoginBody = Static<typeof loginBody>;

type Args = {
  ws: ElysiaWS<{ jwt_auth: { sign: (payload: any) => Promise<string> } }>;
  message: LoginBody;
  validTokens: Set<string>;
};

export const login = async ({ ws, message, validTokens }: Args) => {
  const foundUser = userDTO.findUserByEmail(message.email);

  if (!foundUser) {
    return { error: 'user not found' };
  }

  const isPasswordCorrect = await userDTO.verifyPassword(message.password, foundUser.password_hash);

  if (!isPasswordCorrect) {
    return { error: 'password is incorrect' };
  }

  const token = await ws.data.jwt_auth.sign({
    id: foundUser.id,
    sessionId: randomUUID(),
  });

  validTokens.add(token);

  return { status: 'connected' as const, token };
};
