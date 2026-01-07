import { Elysia, t } from 'elysia';
import { userDTO } from './db/user-dto';
import { sessionDTO } from './db/session-dto';
import { jwtConfig } from './jwt.config';
import { randomUUID } from 'node:crypto';
import { open } from './websocket/open';
import { login, loginBody } from './websocket/login';
import { logout, logoutBody } from './websocket/logout';
import { createList, createListBody } from './websocket/create-list';
import { updateList, updateListBody } from './websocket/update-list';
import { deleteList, deleteListBody } from './websocket/delete-list';
import { cleanupList, cleanupListBody } from './websocket/cleanup-list';
import { createItem, createItemBody } from './websocket/create-item';
import { updateItem, updateItemBody } from './websocket/update-item';
import { deleteItem, deleteItemBody } from './websocket/delete-item';

const app = new Elysia()
  .use(jwtConfig)
  .derive(async ({ cookie, jwt_auth }) => {
    const token = cookie.auth_token?.value;
    if (!token) return { userId: null, sessionId: null };

    const payload = await jwt_auth.verify(token);
    if (!payload || typeof payload.sessionId !== 'string' || typeof payload.id !== 'string') {
      return { userId: null, sessionId: null };
    }

    if (!sessionDTO.isValidSession(payload.sessionId, payload.id)) {
      return { userId: null, sessionId: null };
    }

    return { userId: payload.id, sessionId: payload.sessionId };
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

      const sessionId = randomUUID();
      const token = await jwt_auth.sign({
        id: newUser.id,
        sessionId,
      });

      sessionDTO.createSession(sessionId, newUser.id);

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
      loginBody,
      logoutBody,
      createListBody,
      deleteListBody,
      updateListBody,
      cleanupListBody,
      createItemBody,
      updateItemBody,
      deleteItemBody,
    ]),
    open(ws) {
      const result = open({ data: ws.data });

      if ('action' in result) {
        ws.subscribe('todo-updates');
      }

      ws.send(JSON.stringify(result));
    },
    message(ws, message) {
      if (!ws.data.userId) {
        ws.send(JSON.stringify({ status: 'unauthorized' }));

        switch (message.action) {
          case 'login': {
            login({ data: ws.data, message }).then(result => ws.send(JSON.stringify(result)));
            break;
          }
        }

        return;
      }

      switch (message.action) {
        case 'logout': {
          ws.send(JSON.stringify(logout({ data: ws.data })));
          break;
        }
        case 'create-list': {
          const changes = createList({ message });
          ws.send(JSON.stringify(changes));
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'update-list': {
          const changes = updateList({ message });
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'delete-list': {
          const changes = deleteList({ message });
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'cleanup-list': {
          const changes = cleanupList({ message });
          ws.send(JSON.stringify(changes));
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'create-item': {
          const changes = createItem({ message });
          ws.send(JSON.stringify(changes));
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'update-item': {
          const changes = updateItem({ message });
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        case 'delete-item': {
          const changes = deleteItem({ message });
          ws.publish('todo-updates', JSON.stringify(changes));
          break;
        }
        default:
          ws.send('invalid action');
          break;
      }
    },
  });

app.listen(process.env.PORT ?? 3000);

console.log(`BE running on port ${process.env.PORT}`);
