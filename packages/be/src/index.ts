import { Elysia, t } from 'elysia';
import { userDTO } from './db/user-dto';
import { sessionDTO } from './db/session-dto';
import { dataDTO } from './db/data-dto';
import { resetDemoBoard, seedDemoBoardIfEmpty } from './db/demo-seed';
import { DEMO_BOARD_ID, DEMO_USER_ID } from './db/constants';
import { jwtConfig } from './jwt.config';
import { randomUUID } from 'node:crypto';
import { open } from './websocket/open';
import { login, loginBody } from './websocket/login';
import { demoLogin, demoLoginBody } from './websocket/demo-login';
import { logout, logoutBody } from './websocket/logout';
import { createList, createListBody } from './websocket/create-list';
import { updateList, updateListBody } from './websocket/update-list';
import { deleteList, deleteListBody } from './websocket/delete-list';
import { cleanupList, cleanupListBody } from './websocket/cleanup-list';
import { createItem, createItemBody } from './websocket/create-item';
import { updateItem, updateItemBody } from './websocket/update-item';
import { deleteItem, deleteItemBody } from './websocket/delete-item';
import { SlidingWindowRateLimiter, normalizeClientKey } from './rate-limit';

const topicFor = (boardId: string) => `todo-updates:${boardId}`;

const RATE_LIMIT_MAX_KEYS = 10_000;

const unauthLimiter = new SlidingWindowRateLimiter(20, 60_000, RATE_LIMIT_MAX_KEYS);
const demoWriteLimiter = new SlidingWindowRateLimiter(100, 10_000, RATE_LIMIT_MAX_KEYS);

const app = new Elysia()
  .use(jwtConfig)
  .derive(async ({ cookie, jwt_auth, headers, server, request }) => {
    // Trusted reverse proxy, so the real client IP is the last X-Forwarded-For entry.
    const forwardedFor = headers['x-forwarded-for'];
    const rawIp = forwardedFor
      ? forwardedFor.split(',').pop()!.trim()
      : (server?.requestIP(request)?.address ?? 'unknown');
    const clientIp = normalizeClientKey(rawIp);

    const token = cookie.auth_token?.value;
    if (!token) return { userId: null, sessionId: null, boardId: null, clientIp };

    const payload = await jwt_auth.verify(token);
    if (!payload || typeof payload.sessionId !== 'string' || typeof payload.id !== 'string') {
      return { userId: null, sessionId: null, boardId: null, clientIp };
    }

    if (!sessionDTO.isValidSession(payload.sessionId, payload.id)) {
      return { userId: null, sessionId: null, boardId: null, clientIp };
    }

    return { userId: payload.id, sessionId: payload.sessionId, boardId: userDTO.findBoardId(payload.id), clientIp };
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
      demoLoginBody,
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

      if (ws.data.userId && ws.data.boardId) {
        ws.subscribe(topicFor(ws.data.boardId));
      }

      ws.send(JSON.stringify(result));
    },
    message(ws, message) {
      const now = Date.now();

      if (!ws.data.userId || !ws.data.boardId) {
        if (!unauthLimiter.allow(ws.data.clientIp, now)) return;

        ws.send(JSON.stringify({ status: 'unauthorized' }));

        switch (message.action) {
          case 'login': {
            login({ data: ws.data, message }).then(result => ws.send(JSON.stringify(result)));
            break;
          }
          case 'demo-login': {
            demoLogin({ data: ws.data }).then(result => ws.send(JSON.stringify(result)));
            break;
          }
        }

        return;
      }

      const boardId = ws.data.boardId;

      if (boardId === DEMO_BOARD_ID && !demoWriteLimiter.allow(ws.data.clientIp, now)) {
        ws.send(JSON.stringify({ status: 'rate-limited' }));
        return;
      }

      const topic = topicFor(boardId);

      switch (message.action) {
        case 'logout': {
          ws.send(JSON.stringify(logout({ data: ws.data })));
          break;
        }
        case 'create-list': {
          const changes = createList({ message, boardId });
          if (!changes) break;
          ws.send(JSON.stringify(changes));
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        case 'update-list': {
          const changes = updateList({ message, boardId });
          if (!changes) break;
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        case 'delete-list': {
          const changes = deleteList({ message, boardId });
          if (!changes) break;
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        case 'cleanup-list': {
          const changes = cleanupList({ message, boardId });
          if (!changes) break;
          ws.send(JSON.stringify(changes));
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        case 'create-item': {
          const changes = createItem({ message, boardId });
          if (!changes) break;
          ws.send(JSON.stringify(changes));
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        case 'update-item': {
          const changes = updateItem({ message, boardId });
          if (!changes) break;
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        case 'delete-item': {
          const changes = deleteItem({ message, boardId });
          if (!changes) break;
          ws.publish(topic, JSON.stringify(changes));
          break;
        }
        default:
          ws.send('invalid action');
          break;
      }
    },
  });

app.listen(process.env.PORT ?? 3000);

seedDemoBoardIfEmpty();

const configuredResetInterval = Number(process.env.DEMO_RESET_INTERVAL_MS);
const DEMO_RESET_INTERVAL_MS =
  Number.isFinite(configuredResetInterval) && configuredResetInterval > 0
    ? Math.max(configuredResetInterval, 1000)
    : 60 * 60 * 1000;

setInterval(() => {
  resetDemoBoard();
  sessionDTO.deleteUserSessions(DEMO_USER_ID);
  app.server?.publish(topicFor(DEMO_BOARD_ID), JSON.stringify(dataDTO.getState(DEMO_BOARD_ID)));
}, DEMO_RESET_INTERVAL_MS);

console.log(`BE running on port ${process.env.PORT}`);
