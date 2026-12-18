import { jwt } from '@elysiajs/jwt';

export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

export const jwtConfig = jwt({
  name: 'jwt_auth',
  secret: process.env.JWT_SECRET!,
  exp: `${SESSION_TTL_SECONDS}s`,
});

export const authCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/',
  maxAge: SESSION_TTL_SECONDS,
} as const;
