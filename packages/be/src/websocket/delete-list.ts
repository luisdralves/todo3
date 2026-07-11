import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const deleteListBody = t.Object({
  action: t.Literal('delete-list'),
  listId: t.String(),
});

export type DeleteListBody = Static<typeof deleteListBody>;

type Args = {
  message: DeleteListBody;
  boardId: string;
};

export const deleteList = ({ message, boardId }: Args) => {
  return dataDTO.deleteList(boardId, message.listId);
};
