import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ListType, ItemType } from '../../types';
import { State, WsContext, WsContextType } from '.';

type Action =
  | { type: 'SET_INITIAL_STATE'; payload: ListType[] }
  | { type: 'CREATE_LIST'; payload: Omit<ListType, 'items'> }
  | { type: 'DELETE_LIST'; payload: { listId: string } }
  | { type: 'UPDATE_LIST'; payload: { id: string; title: string } }
  | { type: 'CREATE_ITEM'; payload: ItemType }
  | { type: 'DELETE_ITEM'; payload: { itemId: string } }
  | { type: 'UPDATE_ITEM'; payload: Partial<ItemType> & { id: string } };

const initialState: State = {
  lists: new Map(),
  items: new Map(),
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_INITIAL_STATE': {
      const lists: State['lists'] = new Map();
      const items: State['items'] = new Map();

      action.payload.forEach(list => {
        lists.set(list.id, {
          id: list.id,
          itemIds: list.items.map(item => item.id),
          title: list.title,
          createdAt: new Date(list.createdAt),
        });
        list.items.forEach(item => {
          items.set(item.id, item);
        });
      });

      return { lists, items };
    }

    case 'CREATE_LIST': {
      const { id, title, createdAt } = action.payload;
      const lists = new Map(state.lists);
      lists.set(id, { id, itemIds: [], title, createdAt: new Date(createdAt) });
      return { ...state, lists };
    }

    case 'DELETE_LIST': {
      const { listId } = action.payload;
      const lists = new Map(state.lists);
      const items = new Map(state.items);

      // Delete all items belonging to this list
      for (const [itemId, item] of items.entries()) {
        if (item.listId === listId) {
          items.delete(itemId);
        }
      }

      lists.delete(listId);
      return { lists, items };
    }

    case 'UPDATE_LIST': {
      const { id, title } = action.payload;
      const lists = new Map(state.lists);
      const list = lists.get(id);
      if (list) {
        lists.set(id, { ...list, title });
      }
      return { ...state, lists };
    }

    case 'CREATE_ITEM': {
      const items = new Map(state.items);
      items.set(action.payload.id, action.payload);
      const lists = new Map(state.lists);
      const list = lists.get(action.payload.listId);
      if (list) {
        lists.set(action.payload.listId, { ...list, itemIds: [...list.itemIds, action.payload.id] });
      }
      return { ...state, items, lists };
    }

    case 'DELETE_ITEM': {
      const items = new Map(state.items);
      items.delete(action.payload.itemId);
      return { ...state, items };
    }

    case 'UPDATE_ITEM': {
      const { id, ...updates } = action.payload;
      const items = new Map(state.items);
      const item = items.get(id);
      if (item) {
        console.log('before', item, updates);
        items.set(id, { ...item, ...updates, label: updates.label ?? item.label });
      }
      console.log('after', items.get(id));
      return { ...state, items };
    }

    default:
      return state;
  }
}

export const WsProvider = ({ children }: { children: React.ReactNode }) => {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, dispatch] = useReducer(reducer, initialState);
  console.log(state);
  const [connectionStatus, setConnectionStatus] = useState<WsContextType['connectionStatus']>('connecting');

  const addList = useCallback(() => {
    wsRef.current?.send(JSON.stringify({ action: 'create-list' }));
  }, []);

  const deleteList = useCallback((listId: string) => {
    wsRef.current?.send(JSON.stringify({ action: 'delete-list', listId }));
    dispatch({ type: 'DELETE_LIST', payload: { listId } });
  }, []);

  const updateList = useCallback((listId: string, title: string = '') => {
    wsRef.current?.send(JSON.stringify({ action: 'update-list', listId, list: { title } }));
    dispatch({ type: 'UPDATE_LIST', payload: { id: listId, title } });
  }, []);

  const addItem = useCallback((listId: string) => {
    wsRef.current?.send(JSON.stringify({ action: 'create-item', listId }));
  }, []);

  const deleteItem = useCallback((itemId: string) => {
    wsRef.current?.send(JSON.stringify({ action: 'delete-item', itemId }));
    dispatch({ type: 'DELETE_ITEM', payload: { itemId } });
  }, []);

  const updateItem = useCallback((itemId: string, label?: string, checked?: boolean) => {
    wsRef.current?.send(JSON.stringify({ action: 'update-item', item: { id: itemId, label, checked } }));
    dispatch({ type: 'UPDATE_ITEM', payload: { id: itemId, label, checked } });
  }, []);

  const connectWebSocket = useCallback(() => {
    const ws = new WebSocket('wss://todo-test.bate-estacas.xyz/api/ws');
    wsRef.current = ws;

    ws.onopen = () => {
      setConnectionStatus('connected');
      console.log('ws opened');
    };

    ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        console.log('ws message', data);
        switch (data.action) {
          case 'initial-state':
            dispatch({ type: 'SET_INITIAL_STATE', payload: data.initialState });
            break;
          case 'create-list':
            dispatch({ type: 'CREATE_LIST', payload: { ...data.list, items: [] } });
            break;
          case 'delete-list':
            dispatch({ type: 'DELETE_LIST', payload: { listId: data.listId } });
            break;
          case 'update-list':
            dispatch({ type: 'UPDATE_LIST', payload: { id: data.list.id, title: data.list.title } });
            break;
          case 'create-item':
            dispatch({ type: 'CREATE_ITEM', payload: data.item });
            break;
          case 'delete-item':
            dispatch({ type: 'DELETE_ITEM', payload: { itemId: data.itemId } });
            break;
          case 'update-item':
            dispatch({ type: 'UPDATE_ITEM', payload: data.item });
            break;
          default:
            console.warn('ws message unparsed', data);
        }
      } catch (error) {
        console.error('ws message error', event.data, error);
      }
    };

    ws.onclose = event => {
      console.log('ws closed', event);
      if (event.code === 4401 || event.code === 1006) {
        setConnectionStatus('disconnected');
      }
    };
  }, []);

  useEffect(() => {
    connectWebSocket();

    return () => {
      wsRef.current?.close();
    };
  }, [connectWebSocket]);

  return (
    <WsContext.Provider
      value={{ addList, deleteList, updateList, addItem, deleteItem, updateItem, state, connectionStatus }}
    >
      {children}
    </WsContext.Provider>
  );
};
