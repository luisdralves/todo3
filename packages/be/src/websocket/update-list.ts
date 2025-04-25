import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const updateListBody = t.Object({
  action: t.Literal('update-list'),
  list: t.Object({
    id: t.String(),
    title: t.Optional(t.String()),
  }),
});

export type UpdateListBody = Static<typeof updateListBody>;

type Args = {
  message: UpdateListBody;
};

export const updateList = ({ message }: Args) => {
  return dataDTO.updateList(message.list.id, {
    title: message.list.title,
  });
};
