import { useCallback, useEffect, useReducer, useRef } from 'react';
import { WsContext } from '.';
import type { CrudBody, AuthResponse, AuthBody } from 'be/websocket/types';
import { initialState, reducer, type Action } from './reducer';

export const WsProvider = ({ children }: { children: React.ReactNode }) => {
  const wsRef = useRef<WebSocket | null>(null);
  const [state, dispatch] = useReducer(reducer, initialState);
  const connectionStatusRef = useRef(state.connectionStatus);
  const loginTicketRef = useRef<string | null>(null);

  const send = useCallback((body: CrudBody | AuthBody) => {
    wsRef.current?.send(JSON.stringify(body));
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      send({ action: 'login', email, password });
    },
    [send],
  );

  const demoLogin = useCallback(() => {
    send({ action: 'demo-login' });
  }, [send]);

  const logout = useCallback(() => {
    send({ action: 'logout' });
  }, [send]);

  const addList = useCallback(() => {
    send({ action: 'create-list' });
  }, [send]);

  const updateList = useCallback(
    (listId: string, title = '') => {
      send({ action: 'update-list', list: { id: listId, title } });
      dispatch({ action: 'update-list', list: { id: listId, title } });
    },
    [send],
  );

  const deleteList = useCallback(
    (listId: string) => {
      send({ action: 'delete-list', listId });
      dispatch({ action: 'delete-list', listId });
    },
    [send],
  );

  const cleanupList = useCallback(
    (listId: string) => {
      send({ action: 'cleanup-list', listId });
    },
    [send],
  );

  const addItem = useCallback(
    (listId: string) => {
      send({ action: 'create-item', listId });
    },
    [send],
  );

  const updateItem = useCallback(
    (itemId: string, label?: string, checked?: boolean) => {
      send({ action: 'update-item', item: { id: itemId, label, checked } });
      dispatch({ action: 'update-item', item: { id: itemId, label, checked } });
    },
    [send],
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      send({ action: 'delete-item', itemId });
      dispatch({ action: 'delete-item', itemId });
    },
    [send],
  );

  const connectWebSocket = useCallback(() => {
    dispatch({ status: 'connecting' });

    const url = new URL(import.meta.env.PUBLIC_WS_URL!);
    if (loginTicketRef.current) {
      url.searchParams.set('ticket', loginTicketRef.current);
      loginTicketRef.current = null;
    }
    const ws = new WebSocket(url);

    if (wsRef.current) {
      wsRef.current.close();
    }

    wsRef.current = ws;

    ws.onopen = () => {
      console.log('ws opened');
    };

    ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data) as Action | AuthResponse;
        console.log('ws message', data);

        if ((data as { status?: string }).status === 'rate-limited') {
          console.warn('ws rate limited');
          return;
        }

        if ('status' in data && data.status) {
          dispatch(data);

          if (data.status === 'connected' && 'ticket' in data) {
            loginTicketRef.current = data.ticket;
          }

          if (data.status !== connectionStatusRef.current) {
            connectionStatusRef.current = data.status;
            connectWebSocket();
          }

          return;
        }

        if ('action' in data) {
          switch (data.action) {
            case 'initial-state':
            case 'create-list':
            case 'update-list':
            case 'delete-list':
            case 'cleanup-list':
            case 'create-item':
            case 'update-item':
            case 'delete-item':
              dispatch(data);
              return;
            default:
              console.warn('ws message unknown action', data);
              return;
          }
        }
        console.warn('ws message unparsed', data);
      } catch (error) {
        console.error('ws message error', event.data, error);
      }
    };

    ws.onclose = event => {
      console.log('ws closed', event);
      dispatch({ status: 'disconnected' });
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
      value={{
        addList,
        deleteList,
        updateList,
        cleanupList,
        addItem,
        deleteItem,
        updateItem,
        state,
        login,
        demoLogin,
        logout,
        connectWebSocket,
      }}
    >
      {children}
    </WsContext.Provider>
  );
};
