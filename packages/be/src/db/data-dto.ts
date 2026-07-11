import { randomUUID } from 'node:crypto';
import { db } from '.';
import { DEMO_BOARD_ID, DEMO_MAX_ITEMS_PER_LIST, DEMO_MAX_LISTS } from './constants';
import { countLists, insertItem, insertList } from './rows';

type ItemWithoutId = {
  listId: string;
  label?: string;
  checked?: boolean;
};

type ListWithoutId = {
  title?: string;
  createdAt?: Date;
};

const listInBoard = (listId: string, boardId: string): boolean => {
  return (
    db.query('SELECT 1 FROM lists WHERE id = $id AND boardId = $boardId').get({
      $id: listId,
      $boardId: boardId,
    }) !== null
  );
};

const countItems = (listId: string): number => {
  return (db.query('SELECT COUNT(*) AS c FROM items WHERE listId = $listId').get({ $listId: listId }) as { c: number }).c;
};

export const dataDTO = {
  getState: (boardId: string) => {
    const listsQuery = db.query(`
      SELECT
        l.id,
        l.title,
        l.createdAt,
        (
          SELECT GROUP_CONCAT(id)
          FROM (SELECT id FROM items WHERE listId = l.id ORDER BY rowid ASC)
        ) as itemIds
      FROM lists l
      WHERE l.boardId = $boardId
      ORDER BY l.createdAt DESC
    `);

    const itemsQuery = db.query(`
      SELECT i.id, i.listId, i.label, i.checked
      FROM items i
      JOIN lists l ON i.listId = l.id
      WHERE l.boardId = $boardId
    `);

    const lists = listsQuery.all({ $boardId: boardId }) as {
      id: string;
      title: string;
      createdAt: string;
      itemIds: string | null;
    }[];
    const items = itemsQuery.all({ $boardId: boardId }) as {
      id: string;
      listId: string;
      label: string;
      checked: boolean;
    }[];

    return {
      action: 'initial-state' as const,
      initialState: {
        lists: lists.map(list => ({
          ...list,
          createdAt: new Date(list.createdAt),
          itemIds: list.itemIds ? list.itemIds.split(',') : [],
        })),
        items,
      },
    };
  },
  createList: (boardId: string, list: ListWithoutId) => {
    if (boardId === DEMO_BOARD_ID && countLists(boardId) >= DEMO_MAX_LISTS) return null;

    const id = randomUUID();
    const title = list.title ?? '';
    const createdAt = list.createdAt ?? new Date();
    insertList(boardId, id, title, createdAt);

    return {
      action: 'create-list' as const,
      list: {
        id,
        title,
        createdAt: createdAt.toISOString(),
      },
    };
  },
  createItem: (boardId: string, item: ItemWithoutId) => {
    if (!listInBoard(item.listId, boardId)) return null;
    if (boardId === DEMO_BOARD_ID && countItems(item.listId) >= DEMO_MAX_ITEMS_PER_LIST) return null;

    const id = randomUUID();
    const label = item.label ?? '';
    const checked = !!item.checked;
    insertItem(id, item.listId, label, checked);

    return {
      action: 'create-item' as const,
      item: { id, listId: item.listId, label, checked },
    };
  },
  deleteList: (boardId: string, id: string) => {
    const { changes } = db.query('DELETE FROM lists WHERE id = $id AND boardId = $boardId').run({
      $id: id,
      $boardId: boardId,
    });
    if (changes === 0) return null;
    return { action: 'delete-list' as const, listId: id };
  },
  cleanupList: (boardId: string, listId: string) => {
    if (!listInBoard(listId, boardId)) return null;
    db.query('DELETE FROM items WHERE listId = $listId AND checked = 1').run({ $listId: listId });
    return { action: 'cleanup-list' as const, listId };
  },
  deleteItem: (boardId: string, id: string) => {
    const { changes } = db
      .query('DELETE FROM items WHERE id = $id AND listId IN (SELECT id FROM lists WHERE boardId = $boardId)')
      .run({ $id: id, $boardId: boardId });
    if (changes === 0) return null;
    return { action: 'delete-item' as const, itemId: id };
  },
  updateList: (boardId: string, id: string, list: Omit<ListWithoutId, 'createdAt'>) => {
    const { changes } = db.query('UPDATE lists SET title = $title WHERE id = $id AND boardId = $boardId').run({
      $id: id,
      $title: list.title ?? '',
      $boardId: boardId,
    });
    if (changes === 0) return null;
    return {
      action: 'update-list' as const,
      list: {
        id,
        title: list.title ?? '',
      },
    };
  },
  updateItem: (boardId: string, id: string, item: Partial<Omit<ItemWithoutId, 'listId'>>) => {
    const setStatements = [
      item.label !== undefined ? 'label = $label' : '',
      item.checked !== undefined ? 'checked = $checked' : '',
    ]
      .filter(Boolean)
      .join(', ');

    if (setStatements === '') return null;

    const { changes } = db
      .query(`
        UPDATE items
        SET ${setStatements}
        WHERE id = $id AND listId IN (SELECT id FROM lists WHERE boardId = $boardId)
      `)
      .run({
        $id: id,
        $boardId: boardId,
        ...(item.label !== undefined && { $label: item.label }),
        ...(item.checked !== undefined && { $checked: !!item.checked }),
      });

    if (changes === 0) return null;
    return {
      action: 'update-item' as const,
      item: {
        id,
        ...(item.label !== undefined && { label: item.label }),
        ...(item.checked !== undefined && { checked: !!item.checked }),
      },
    };
  },
};
