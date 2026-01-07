import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const cleanupListBody = t.Object({
  action: t.Literal('cleanup-list'),
  listId: t.String(),
});

export type CleanupListBody = Static<typeof cleanupListBody>;

type Args = {
  message: CleanupListBody;
};

export const cleanupList = ({ message }: Args) => {
  return dataDTO.cleanupList(message.listId);
};
