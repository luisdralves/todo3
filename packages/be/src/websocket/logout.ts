import { t, type Static } from 'elysia';
import type { ElysiaWS } from 'elysia/dist/ws';

export const logoutBody = t.Object({
  action: t.Literal('logout'),
});

export type LogoutBody = Static<typeof logoutBody>;

type Args = {
  ws: ElysiaWS<{ token?: string }>;
  message: LogoutBody;
  validTokens: Set<string>;
};

export const logout = ({ ws, validTokens }: Args) => {
  if (ws.data.token) {
    validTokens.delete(ws.data.token);
  }

  return { status: 'unauthorized' as const };
};
