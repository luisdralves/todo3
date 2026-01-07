import { dataDTO } from '../db/data-dto';

type Args = {
  data: { userId: string | null };
};

export const open = ({ data }: Args) => {
  if (!data.userId) {
    return { action: 'status' as const, status: 'unauthorized' as const };
  }

  return dataDTO.getState();
};
