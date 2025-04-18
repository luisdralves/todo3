import { Elysia, t } from 'elysia';
import { userDTO } from './user-dto';
import { jwtConfig } from './jwt.config';
import { randomUUID } from 'crypto';

const authBody = t.Object({
  email: t.String(),
  password: t.String(),
});

const validTokens = new Set<string>();

const app = new Elysia()
  .use(jwtConfig)
  .derive(async ({ cookie, jwt_auth }) => {
    const token = cookie.auth_token?.value;
    if (!token || !validTokens.has(token)) return { user: null };

    const user = await jwt_auth.verify(token);
    return { user };
  })
  .post(
    '/signup',
    async ({ body, error, jwt_auth, cookie }) => {
      const foundUser = userDTO.findUserByEmail(body.email);

      if (foundUser) return error(400, 'User already exists');

      const newUser = await userDTO.createUser({
        email: body.email,
        password: body.password,
      });

      if (!newUser) return error(400, 'Problems creating user');

      const token = await jwt_auth.sign({
        id: newUser.id,
        sessionId: randomUUID(),
      });

      validTokens.add(token);

      cookie.auth_token.set({
        value: token,
        httpOnly: true,
        secure: true,
        path: '/',
      });

      return { success: true };
    },
    { body: authBody },
  )
  .post(
    '/login',
    async ({ body, error, jwt_auth, cookie }) => {
      const foundUser = userDTO.findUserByEmail(body.email);

      if (!foundUser) return error(400, 'User does not exist');

      const isPasswordCorrect = await userDTO.verifyPassword(body.password, foundUser.password_hash);

      if (!isPasswordCorrect) error(400, 'Password is incorrect');

      const token = await jwt_auth.sign({
        id: foundUser.id,
        sessionId: randomUUID(),
      });

      validTokens.add(token);

      cookie.auth_token.set({
        value: token,
        httpOnly: true,
        secure: true,
        path: '/',
      });

      return { success: true };
    },
    { body: authBody },
  )
  .get('/me', ({ user, error }) => {
    if (!user) return error(401, 'Not Authorized');
    return { user };
  })
  .post('/logout', ({ cookie }) => {
    const token = cookie.auth_token.value;

    if (token) {
      validTokens.delete(token);
    }

    cookie.auth_token.remove();
    return { success: true };
  });

app.listen(process.env.PORT!);
