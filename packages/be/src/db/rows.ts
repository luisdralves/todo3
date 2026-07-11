import { db } from '.';

export const insertList = (boardId: string, id: string, title: string, createdAt: Date) => {
  db.query('INSERT INTO lists (id, title, createdAt, boardId) VALUES ($id, $title, $createdAt, $boardId)').run({
    $id: id,
    $title: title,
    $createdAt: createdAt.toISOString(),
    $boardId: boardId,
  });
};

export const insertItem = (id: string, listId: string, label: string, checked: boolean) => {
  db.query('INSERT INTO items (id, listId, label, checked) VALUES ($id, $listId, $label, $checked)').run({
    $id: id,
    $listId: listId,
    $label: label,
    $checked: checked,
  });
};

export const countLists = (boardId: string): number => {
  return (
    db.query('SELECT COUNT(*) AS c FROM lists WHERE boardId = $boardId').get({ $boardId: boardId }) as { c: number }
  ).c;
};
