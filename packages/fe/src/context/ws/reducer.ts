import type { State } from '.';
import type { CrudResponse, Open } from 'be/websocket/types';

export type Action = Open['response'] | CrudResponse | { status: State['connectionStatus'] };

export const initialState: State = {
  lists: new Map(),
  items: new Map(),
  connectionStatus: 'connecting',
};

export function reducer(state: State, action: Action): State {
  if ('status' in action) {
    return { ...state, connectionStatus: action.status };
  }

  switch (action.action) {
    case 'initial-state': {
      const lists: State['lists'] = new Map();
      const items: State['items'] = new Map();

      for (const item of action.initialState.items) {
        items.set(item.id, item);
      }

      for (const list of action.initialState.lists) {
        lists.set(list.id, {
          id: list.id,
          itemIds: list.itemIds,
          title: list.title,
          createdAt: new Date(list.createdAt),
        });
      }

      return { lists, items, connectionStatus: 'connected' };
    }

    case 'create-list': {
      const { id, title, createdAt } = action.list;
      const lists = new Map(state.lists);
      lists.set(id, { id, itemIds: [], title, createdAt: new Date(createdAt) });
      return { ...state, lists };
    }

    case 'delete-list': {
      const lists = new Map(state.lists);
      const items = new Map(state.items);

      for (const [itemId, item] of items.entries()) {
        if (item.listId === action.listId) {
          items.delete(itemId);
        }
      }

      lists.delete(action.listId);
      return { ...state, lists, items };
    }

    case 'update-list': {
      const { id, title } = action.list;
      const lists = new Map(state.lists);
      const list = lists.get(id);
      if (list) {
        lists.set(id, { ...list, title });
      }
      return { ...state, lists };
    }

    case 'create-item': {
      const items = new Map(state.items);
      items.set(action.item.id, action.item);
      const lists = new Map(state.lists);
      const list = lists.get(action.item.listId);
      if (list) {
        lists.set(action.item.listId, { ...list, itemIds: [...list.itemIds, action.item.id] });
      }
      return { ...state, items, lists };
    }

    case 'update-item': {
      const { id, ...updates } = action.item;
      const items = new Map(state.items);
      const item = items.get(id);
      if (item) {
        items.set(id, { ...item, ...updates, label: updates.label ?? item.label });
      }
      return { ...state, items };
    }

    case 'delete-item': {
      const items = new Map(state.items);
      items.delete(action.itemId);
      return { ...state, items };
    }

    case 'cleanup-list': {
      const items = new Map(state.items);
      const lists = new Map(state.lists);
      const list = lists.get(action.listId);

      if (list) {
        const remainingItemIds = list.itemIds.filter(id => {
          const item = items.get(id);
          if (item?.checked) {
            items.delete(id);
            return false;
          }
          return true;
        });
        lists.set(action.listId, { ...list, itemIds: remainingItemIds });
      }

      return { ...state, items, lists };
    }

    default:
      return state;
  }
}
