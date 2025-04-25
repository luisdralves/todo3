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
};

export const updateItem = ({ message }: Args) => {
  return dataDTO.updateItem(message.item.id, {
    label: message.item.label,
    checked: message.item.checked,
  });
};
