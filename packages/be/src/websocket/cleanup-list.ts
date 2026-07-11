import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const cleanupListBody = t.Object({
  action: t.Literal('cleanup-list'),
  listId: t.String(),
});

export type CleanupListBody = Static<typeof cleanupListBody>;

type Args = {
  message: CleanupListBody;
  boardId: string;
};

export const cleanupList = ({ message, boardId }: Args) => {
  return dataDTO.cleanupList(boardId, message.listId);
};
