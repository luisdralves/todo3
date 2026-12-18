import { LRUCache } from 'lru-cache';
import { randomBytes } from 'node:crypto';

// A WebSocket message can't set an HttpOnly cookie. Login hands the client a single-use ticket instead; the client
// reconnects with ?ticket=… and the upgrade response carries the Set-Cookie.
const tickets = new LRUCache<string, string>({ max: 10_000, ttl: 30_000 });

export const issueLoginTicket = (token: string) => {
  const ticket = randomBytes(32).toString('base64url');
  tickets.set(ticket, token);
  return ticket;
};

export const redeemLoginTicket = (ticket: string) => {
  const token = tickets.get(ticket);
  tickets.delete(ticket);
  return token;
};
