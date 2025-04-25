import { t, type Static } from 'elysia';

export const logoutBody = t.Object({
  action: t.Literal('logout'),
});

export type LogoutBody = Static<typeof logoutBody>;

type Args = {
  data: { token?: string };
  message: LogoutBody;
  validTokens: Set<string>;
};

export const logout = ({ data, validTokens }: Args) => {
  if (data.token) {
    validTokens.delete(data.token);
  }

  return { status: 'unauthorized' as const };
};
