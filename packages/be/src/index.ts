import { Elysia, t } from 'elysia';
import { userDTO } from './db/user-dto';
import { jwtConfig } from './jwt.config';
import { randomUUID } from 'crypto';
import { dataDTO } from './db/data-dto';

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
    return { user, token };
  })
  .get('/ping', () => {
    return { success: true };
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
    async ({ body, error, jwt_auth, redirect, cookie }) => {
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

      return redirect('/');
    },
    { body: authBody },
  )
  .get('/me', ({ user, error }) => {
    if (!user) return error(401, 'Not Authorized');
    return { user };
  })
  .post('/logout', ({ cookie, redirect }) => {
    const token = cookie.auth_token.value;

    if (token) {
      validTokens.delete(token);
    }

    cookie.auth_token.remove();
    return redirect('/');
  })
  .ws('/ws', {
    body: t.Union([
      t.Object({
        action: t.Literal('create-list'),
        list: t.Optional(
          t.Object({
            title: t.String(),
          }),
        ),
      }),
      t.Object({
        action: t.Literal('delete-list'),
        listId: t.String(),
      }),
      t.Object({
        action: t.Literal('update-list'),
        list: t.Object({
          id: t.String(),
          title: t.Optional(t.String()),
        }),
      }),
      t.Object({
        action: t.Literal('create-item'),
        listId: t.String(),
        item: t.Optional(
          t.Object({
            label: t.String(),
            checked: t.Boolean(),
          }),
        ),
      }),
      t.Object({
        action: t.Literal('delete-item'),
        itemId: t.String(),
      }),
      t.Object({
        action: t.Literal('update-item'),
        item: t.Object({
          id: t.String(),
          label: t.Optional(t.String()),
          checked: t.Optional(t.Boolean()),
        }),
      }),
    ]),
    open(ws) {
      if (!ws.data.user || !ws.data.token) return ws.close(4401, 'Not Authorized');
      ws.subscribe('todo-updates');
      ws.send(JSON.stringify(dataDTO.getState()));
    },
    message(ws, message) {
      if (!ws.data.user || !ws.data.token) return ws.close(4401, 'Not Authorized');
      switch (message.action) {
        case 'create-list': {
          const changes = dataDTO.createList({
            title: message.list?.title,
          });
          ws.send(JSON.stringify(changes));
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'delete-list': {
          const changes = dataDTO.deleteList(message.listId);
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'update-list': {
          const changes = dataDTO.updateList(message.list.id, {
            title: message.list.title,
          });
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'create-item': {
          const changes = dataDTO.createItem({
            listId: message.listId,
            label: message.item?.label,
            checked: message.item?.checked,
          });
          ws.send(JSON.stringify(changes));
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'delete-item': {
          const changes = dataDTO.deleteItem(message.itemId);
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'update-item': {
          const changes = dataDTO.updateItem(message.item.id, {
            label: message.item.label,
            checked: message.item.checked,
          });
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        default:
          ws.send('invalid action');
          break;
      }
    },
  });

app.listen(process.env.PORT!);
