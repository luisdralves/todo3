import { randomUUID } from 'node:crypto';
import { db } from '.';

type Item = {
  id: string;
  listId: string;
  label: string;
  checked: boolean;
};

type ItemWithoutId = {
  listId: string;
  label?: string;
  checked?: boolean;
};

type List = {
  id: string;
  title: string;
  items: Item[];
  createdAt: Date;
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
    const query = db.query(`
      SELECT 
        l.id,
        l.title,
        l.createdAt,
        json_group_array(
          CASE 
            WHEN i.id IS NOT NULL THEN json_object(
              'id', i.id,
              'listId', i.listId,
              'label', i.label,
              'checked', i.checked
            )
          END
        ) as items
      FROM lists l
      LEFT JOIN items i ON l.id = i.listId
      GROUP BY l.id
      ORDER BY l.createdAt DESC
    `);

    const rows = query.all() as any[];
    return {
      action: 'initial-state',
      initialState: rows.map(row => ({
        ...row,
        items: JSON.parse(row.items).filter(Boolean),
        createdAt: new Date(row.createdAt),
      })) as List[],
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
      action: 'create-list',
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
      action: 'create-item',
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
    return { action: 'delete-list', listId: id };
  },
  deleteItem: (id: string) => {
    const query = db.query('DELETE FROM items WHERE id = $id');
    query.run({ $id: id });
    return { action: 'delete-item', itemId: id };
  },
  updateList: (id: string, list: Omit<ListWithoutId, 'createdAt'>) => {
    const query = db.query('UPDATE lists SET title = $title WHERE id = $id');
    query.run({ $id: id, $title: list.title ?? '' });
    return {
      action: 'update-list',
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
      action: 'update-item',
      item: {
        id: id,
        ...(item.label !== undefined && { label: item.label }),
        ...(item.checked !== undefined && { checked: !!item.checked }),
      },
    };
  },
};
