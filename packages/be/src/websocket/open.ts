import { dataDTO } from '../db/data-dto';

type Args = {
  data: { userId: string | null; boardId: string | null };
};

export const open = ({ data }: Args) => {
  if (!data.userId || !data.boardId) {
    return { action: 'status' as const, status: 'unauthorized' as const };
  }

  return dataDTO.getState(data.boardId);
};
