import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const updateItemBody = t.Object({
  action: t.Literal('update-item'),
  item: t.Object({
    id: t.String(),
    label: t.Optional(t.String()),
    checked: t.Optional(t.Boolean()),
  }),
});

export type UpdateItemBody = Static<typeof updateItemBody>;

type Args = {
  message: UpdateItemBody;
  boardId: string;
};

export const updateItem = ({ message, boardId }: Args) => {
  return dataDTO.updateItem(boardId, message.item.id, {
    label: message.item.label,
    checked: message.item.checked,
  });
};
