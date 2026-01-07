import { t, type Static } from 'elysia';
import { sessionDTO } from '../db/session-dto';

export const logoutBody = t.Object({
  action: t.Literal('logout'),
});

export type LogoutBody = Static<typeof logoutBody>;

type Args = {
  data: { sessionId: string | null; userId: string | null };
};

export const logout = ({ data }: Args) => {
  if (data.sessionId && data.userId) {
    sessionDTO.deleteSession(data.sessionId, data.userId);
  }
  return { status: 'unauthorized' as const };
};
