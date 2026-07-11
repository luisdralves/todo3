import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const deleteItemBody = t.Object({
  action: t.Literal('delete-item'),
  itemId: t.String(),
});

export type DeleteItemBody = Static<typeof deleteItemBody>;

type Args = {
  message: DeleteItemBody;
  boardId: string;
};

export const deleteItem = ({ message, boardId }: Args) => {
  return dataDTO.deleteItem(boardId, message.itemId);
};
