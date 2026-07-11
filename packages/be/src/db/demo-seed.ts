import { randomUUID } from 'node:crypto';
import { db } from '.';
import { DEMO_BOARD_ID } from './constants';
import { countLists, insertItem, insertList } from './rows';

type SeedList = {
  title: string;
  items: { label: string; checked?: boolean }[];
};

const DEMO_SEED: SeedList[] = [
  {
    title: 'intro',
    items: [
      { label: 'public demo board' },
      { label: 'anyone can edit' },
      { label: 'everyone sees it' },
      { label: 'syncs in real time' },
      { label: 'resets periodically' },
      { label: 'ephemeral' },
    ],
  },
  {
    title: 'try it out',
    items: [{ label: 'add a list' }, { label: 'check me off', checked: true }, { label: 'edit or delete' }],
  },
  {
    title: 'groceries',
    items: [{ label: 'coffee' }, { label: 'bread', checked: true }, { label: 'milk' }],
  },
];

const writeSeed = () => {
  const base = new Date();
  DEMO_SEED.forEach((list, index) => {
    const listId = randomUUID();
    insertList(DEMO_BOARD_ID, listId, list.title, new Date(base.getTime() - index * 1000));
    for (const item of list.items) {
      insertItem(randomUUID(), listId, item.label, !!item.checked);
    }
  });
};

export const seedDemoBoardIfEmpty = () => {
  if (countLists(DEMO_BOARD_ID) > 0) return;
  db.transaction(writeSeed)();
};

export const resetDemoBoard = () => {
  db.transaction(() => {
    db.query('DELETE FROM lists WHERE boardId = $boardId').run({ $boardId: DEMO_BOARD_ID });
    writeSeed();
  })();
};
