import { createContext, useContext } from 'react';
import type { ItemType, ListType } from '../../types';

export type State = {
  lists: Map<string, Omit<ListType, 'items'> & { itemIds: string[] }>;
  items: Map<string, ItemType>;
  connectionStatus: 'connected' | 'unauthorized' | 'connecting' | 'disconnected';
};

export type WsContextType = {
  addList: () => void;
  deleteList: (listId: string) => void;
  updateList: (listId: string, title?: string) => void;
  cleanupList: (listId: string) => void;
  addItem: (listId: string) => void;
  deleteItem: (itemId: string) => void;
  updateItem: (itemId: string, label?: string, checked?: boolean) => void;
  login: (email: string, password: string) => void;
  demoLogin: () => void;
  logout: () => void;
  connectWebSocket: () => void;
  state: State;
};

export const WsContext = createContext<WsContextType>(null!);

export const useWs = () => useContext(WsContext);
