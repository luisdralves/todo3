import type { login, LoginBody } from './login';
import type { demoLogin, DemoLoginBody } from './demo-login';
import type { logout, LogoutBody } from './logout';
import type { createList, CreateListBody } from './create-list';
import type { updateList, UpdateListBody } from './update-list';
import type { deleteList, DeleteListBody } from './delete-list';
import type { cleanupList, CleanupListBody } from './cleanup-list';
import type { createItem, CreateItemBody } from './create-item';
import type { updateItem, UpdateItemBody } from './update-item';
import type { deleteItem, DeleteItemBody } from './delete-item';
import type { open } from './open';

export type Open = {
  response: ReturnType<typeof open>;
};

export type Login = {
  body: LoginBody;
  response: Awaited<ReturnType<typeof login>>;
};

export type DemoLogin = {
  body: DemoLoginBody;
  response: Awaited<ReturnType<typeof demoLogin>>;
};

export type Logout = {
  body: LogoutBody;
  response: ReturnType<typeof logout>;
};

export type CreateList = {
  body: CreateListBody;
  response: ReturnType<typeof createList>;
};

export type UpdateList = {
  body: UpdateListBody;
  response: ReturnType<typeof updateList>;
};

export type DeleteList = {
  body: DeleteListBody;
  response: ReturnType<typeof deleteList>;
};

export type CleanupList = {
  body: CleanupListBody;
  response: ReturnType<typeof cleanupList>;
};

export type CreateItem = {
  body: CreateItemBody;
  response: ReturnType<typeof createItem>;
};

export type UpdateItem = {
  body: UpdateItemBody;
  response: ReturnType<typeof updateItem>;
};

export type DeleteItem = {
  body: DeleteItemBody;
  response: ReturnType<typeof deleteItem>;
};

export type CrudBody =
  | CreateList['body']
  | UpdateList['body']
  | DeleteList['body']
  | CleanupList['body']
  | CreateItem['body']
  | UpdateItem['body']
  | DeleteItem['body'];
export type AuthBody = Login['body'] | DemoLogin['body'] | Logout['body'];
export type CrudResponse = NonNullable<
  | CreateList['response']
  | UpdateList['response']
  | DeleteList['response']
  | CleanupList['response']
  | CreateItem['response']
  | UpdateItem['response']
  | DeleteItem['response']
>;
export type AuthResponse = Login['response'] | DemoLogin['response'] | Logout['response'];
