import { dataDTO } from '../db/data-dto';
import type { JWTPayloadSpec } from '@elysiajs/jwt';

type Args = {
  data: { token?: string; user: false | (Record<string, string | number> & JWTPayloadSpec) | null };
};

export const open = ({ data }: Args) => {
  if (!data.user || !data.token) {
    return { action: 'status' as const, status: 'unauthorized' as const };
  }

  return dataDTO.getState();
};
