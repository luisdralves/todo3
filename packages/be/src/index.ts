import { Elysia, t } from 'elysia';
import { userDTO } from './db/user-dto';
import { jwtConfig } from './jwt.config';
import { randomUUID } from 'node:crypto';
import { dataDTO } from './db/data-dto';

const validTokens = new Set<string>();

const app = new Elysia()
  .use(jwtConfig)
  .derive(async ({ cookie, jwt_auth }) => {
    const token = cookie.auth_token?.value;
    if (!token || !validTokens.has(token)) return { user: null };

    const user = await jwt_auth.verify(token);
    return { user, token };
  })
  .post(
    '/signup',
    async ({ body, headers, error, jwt_auth, cookie }) => {
      if (headers.authorization !== process.env.SIGNUP_SECRET)
        return error(403, `Request an account at ${process.env.ADMIN_EMAIL}`);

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
    {
      body: t.Object({
        email: t.String(),
        password: t.String(),
      }),
    },
  )
  .ws('/ws', {
    body: t.Union([
      t.Object({
        action: t.Literal('login'),
        email: t.String(),
        password: t.String(),
      }),
      t.Object({
        action: t.Literal('logout'),
      }),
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
      if (!ws.data.user || !ws.data.token) {
        ws.send(JSON.stringify({ status: 'unauthorized' }));
        return;
      }

      ws.subscribe('todo-updates');
      ws.send(JSON.stringify(dataDTO.getState()));
    },
    message(ws, message) {
      if (!ws.data.user || !ws.data.token) {
        ws.send(JSON.stringify({ status: 'unauthorized' }));

        switch (message.action) {
          case 'login': {
            const foundUser = userDTO.findUserByEmail(message.email);

            if (!foundUser) {
              ws.send('user not found');

              return;
            }

            userDTO.verifyPassword(message.password, foundUser.password_hash).then(isPasswordCorrect => {
              if (!isPasswordCorrect) {
                ws.send('password is incorrect');
                return;
              }

              ws.data.jwt_auth
                .sign({
                  id: foundUser.id,
                  sessionId: randomUUID(),
                })
                .then(token => {
                  validTokens.add(token);

                  ws.send(JSON.stringify({ status: 'connected', token }));
                });
            });
            break;
          }
        }

        return;
      }

      switch (message.action) {
        case 'logout': {
          validTokens.delete(ws.data.token);
          ws.send(JSON.stringify({ status: 'unauthorized' }));
          break;
        }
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
