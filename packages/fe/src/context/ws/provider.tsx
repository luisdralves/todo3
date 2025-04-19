import { useCallback, useEffect, useState } from 'react';
import { ListType } from '../../types';
import { WsContext } from '.';

export const WsProvider = ({ children }: { children: React.ReactNode }) => {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [state, setState] = useState<ListType[]>([]);

  const addList = useCallback(() => {
    ws?.send(JSON.stringify({ action: 'create-list' }));
  }, [ws]);

  const deleteList = useCallback(
    (listId: string) => {
      ws?.send(JSON.stringify({ action: 'delete-list', listId }));
      setState(state => state.filter(list => list.id !== listId));
    },
    [ws],
  );

  const updateList = useCallback(
    (listId: string, title: string = '') => {
      ws?.send(JSON.stringify({ action: 'update-list', listId, list: { title } }));
      setState(state => state.map(list => (list.id === listId ? { ...list, title } : list)));
    },
    [ws],
  );

  const addItem = useCallback(
    (listId: string) => {
      ws?.send(JSON.stringify({ action: 'create-item', listId }));
    },
    [ws],
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      ws?.send(JSON.stringify({ action: 'delete-item', itemId }));
      setState(state =>
        state.map(list => ({
          ...list,
          items: list.items.filter(item => item.id !== itemId),
        })),
      );
    },
    [ws],
  );

  const updateItem = useCallback(
    (itemId: string, label?: string, checked?: boolean) => {
      ws?.send(JSON.stringify({ action: 'update-item', item: { id: itemId, label, checked } }));
      setState(state =>
        state.map(list => ({
          ...list,
          items: list.items.map(item =>
            item.id === itemId ?
              {
                ...item,
                ...(label !== undefined && { label }),
                ...(checked !== undefined && { checked }),
              }
            : item,
          ),
        })),
      );
    },
    [ws],
  );

  useEffect(() => {
    const ws = new WebSocket('wss://todo-test-be.bate-estacas.xyz/ws');

    ws.onopen = () => {
      console.log('ws opened');
    };

    ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        console.log('ws message', data);
        switch (data.action) {
          case 'initial-state':
            setState(data.initialState);
            break;
          case 'create-list':
            setState(state => [{ ...data.list, items: [] }, ...state]);
            break;
          case 'delete-list':
            setState(state => state.filter(list => list.id !== data.listId));
            break;
          case 'update-list':
            setState(state => state.map(list => (list.id === data.list.id ? { ...list, ...data.list } : list)));
            break;
          case 'create-item':
            setState(state =>
              state.map(list => (list.id === data.item.listId ? { ...list, items: [...list.items, data.item] } : list)),
            );
            break;
          case 'delete-item':
            setState(state =>
              state.map(list => ({ ...list, items: list.items.filter(item => item.id !== data.itemId) })),
            );
            break;
          case 'update-item':
            setState(state =>
              state.map(list => ({
                ...list,
                items: list.items.map(item => (item.id === data.item.id ? { ...item, ...data.item } : item)),
              })),
            );
            break;

          default:
            console.warn('ws message unparsed', data);
        }
      } catch (error) {
        console.error('ws message error', event.data, error);
      }
    };

    ws.onclose = () => {
      console.log('ws closed');
    };

    setWs(ws);

    return () => {
      ws.close();
    };
  }, []);

  return (
    <WsContext.Provider value={{ addList, deleteList, updateList, addItem, deleteItem, updateItem, state }}>
      {children}
    </WsContext.Provider>
  );
};
