import { t, type Static } from 'elysia';
import { sessionDTO } from '../db/session-dto';
import { randomUUID } from 'node:crypto';
import { DEMO_USER_ID } from '../db/constants';
import { issueLoginTicket } from '../login-tickets';

export const demoLoginBody = t.Object({
  action: t.Literal('demo-login'),
});

export type DemoLoginBody = Static<typeof demoLoginBody>;

type Args = {
  data: { jwt_auth: { sign: (payload: any) => Promise<string> } };
};

export const demoLogin = async ({ data }: Args) => {
  const sessionId = randomUUID();
  const token = await data.jwt_auth.sign({
    id: DEMO_USER_ID,
    sessionId,
  });

  sessionDTO.createSession(sessionId, DEMO_USER_ID);

  return { status: 'connected' as const, ticket: issueLoginTicket(token) };
};
