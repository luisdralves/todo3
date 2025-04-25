import { t, type Static } from 'elysia';
import { dataDTO } from '../db/data-dto';

export const createListBody = t.Object({
  action: t.Literal('create-list'),
  list: t.Optional(
    t.Object({
      title: t.String(),
    }),
  ),
});

export type CreateListBody = Static<typeof createListBody>;

type Args = {
  message: CreateListBody;
};

export const createList = ({ message }: Args) => {
  return dataDTO.createList({
    title: message.list?.title,
  });
};
