import type { ElysiaWS } from 'elysia/dist/ws';
import { dataDTO } from '../db/data-dto';
import type { JWTPayloadSpec } from '@elysiajs/jwt';

type Args = {
  ws: ElysiaWS<{ token?: string; user: false | (Record<string, string | number> & JWTPayloadSpec) | null }>;
};

export const open = ({ ws }: Args) => {
  if (!ws.data.user || !ws.data.token) {
    return { action: 'status' as const, status: 'unauthorized' as const };
  }

  return dataDTO.getState();
};
