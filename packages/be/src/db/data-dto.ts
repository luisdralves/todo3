import { randomUUID } from 'node:crypto';
import { db } from '.';

type ItemWithoutId = {
  listId: string;
  label?: string;
  checked?: boolean;
};

type ListWithoutId = {
  title?: string;
  createdAt?: Date;
};

db.run(`
  PRAGMA foreign_keys = ON;
`);

db.run(`
  CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    createdAt DATETIME NOT NULL
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    listId TEXT NOT NULL,
    label TEXT NOT NULL,
    checked BOOLEAN NOT NULL,
    FOREIGN KEY (listId) REFERENCES lists(id) ON DELETE CASCADE
  )
`);

export const dataDTO = {
  getState: () => {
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
      ORDER BY l.createdAt DESC
    `);

    const itemsQuery = db.query(`
      SELECT id, listId, label, checked
      FROM items
    `);

    const lists = listsQuery.all() as { id: string; title: string; createdAt: string; itemIds: string | null }[];
    const items = itemsQuery.all() as { id: string; listId: string; label: string; checked: boolean }[];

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
  createList: (list: ListWithoutId) => {
    const query = db.query('INSERT INTO lists (id, title, createdAt) VALUES ($id, $title, $createdAt)');
    const data = {
      $id: randomUUID(),
      $title: list.title ?? '',
      $createdAt: (list.createdAt ?? new Date()).toISOString(),
    };
    query.run(data);
    return {
      action: 'create-list' as const,
      list: {
        id: data.$id,
        title: data.$title,
        createdAt: data.$createdAt,
      },
    };
  },
  createItem: (item: ItemWithoutId) => {
    const query = db.query('INSERT INTO items (id, listId, label, checked) VALUES ($id, $listId, $label, $checked)');
    const data = {
      $id: randomUUID(),
      $listId: item.listId,
      $label: item.label ?? '',
      $checked: !!item.checked,
    };
    query.run(data);
    return {
      action: 'create-item' as const,
      item: {
        id: data.$id,
        listId: data.$listId,
        label: data.$label,
        checked: data.$checked,
      },
    };
  },
  deleteList: (id: string) => {
    const query = db.query('DELETE FROM lists WHERE id = $id');
    query.run({ $id: id });
    return { action: 'delete-list' as const, listId: id };
  },
  cleanupList: (listId: string) => {
    db.query('DELETE FROM items WHERE listId = $listId AND checked = 1').run({ $listId: listId });
    return { action: 'cleanup-list' as const, listId };
  },
  deleteItem: (id: string) => {
    const query = db.query('DELETE FROM items WHERE id = $id');
    query.run({ $id: id });
    return { action: 'delete-item' as const, itemId: id };
  },
  updateList: (id: string, list: Omit<ListWithoutId, 'createdAt'>) => {
    const query = db.query('UPDATE lists SET title = $title WHERE id = $id');
    query.run({ $id: id, $title: list.title ?? '' });
    return {
      action: 'update-list' as const,
      list: {
        id: id,
        title: list.title ?? '',
      },
    };
  },
  updateItem: (id: string, item: Partial<Omit<ItemWithoutId, 'listId'>>) => {
    const setStatements = [
      item.label !== undefined ? 'label = $label' : '',
      item.checked !== undefined ? 'checked = $checked' : '',
    ]
      .filter(Boolean)
      .join(', ');

    const query = db.query(`
      UPDATE items 
      SET ${setStatements}
      WHERE id = $id
    `);

    query.run({
      $id: id,
      ...(item.label !== undefined && { $label: item.label }),
      ...(item.checked !== undefined && { $checked: !!item.checked }),
    });
    return {
      action: 'update-item' as const,
      item: {
        id: id,
        ...(item.label !== undefined && { label: item.label }),
        ...(item.checked !== undefined && { checked: !!item.checked }),
      },
    };
  },
};
