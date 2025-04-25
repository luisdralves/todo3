import { createContext, useContext } from 'react';
import { ItemType, ListType } from '../../types';

export type State = {
  lists: Map<string, Omit<ListType, 'items'> & { itemIds: string[] }>;
  items: Map<string, ItemType>;
};

export type WsContextType = {
  addList: () => void;
  deleteList: (listId: string) => void;
  updateList: (listId: string, title?: string) => void;
  addItem: (listId: string) => void;
  deleteItem: (itemId: string) => void;
  updateItem: (itemId: string, label?: string, checked?: boolean) => void;
  state: State;
  connectionStatus: 'connected' | 'disconnected' | 'connecting';
};

export const WsContext = createContext<WsContextType>(null!);

export const useWs = () => useContext(WsContext);
