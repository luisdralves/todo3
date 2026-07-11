import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const createItemBody = t.Object({
  action: t.Literal('create-item'),
  listId: t.String(),
  item: t.Optional(
    t.Object({
      label: t.String(),
      checked: t.Boolean(),
    }),
  ),
});

export type CreateItemBody = Static<typeof createItemBody>;

type Args = {
  message: CreateItemBody;
  boardId: string;
};

export const createItem = ({ message, boardId }: Args) => {
  return dataDTO.createItem(boardId, {
    listId: message.listId,
    label: message.item?.label,
    checked: message.item?.checked,
  });
};
