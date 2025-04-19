import { createContext, useContext } from 'react';
import { ListType } from '../../types';

type WsContextType = {
  addList: () => void;
  deleteList: (listId: string) => void;
  updateList: (listId: string, title?: string) => void;
  addItem: (listId: string) => void;
  deleteItem: (itemId: string) => void;
  updateItem: (itemId: string, label?: string, checked?: boolean) => void;
  state: ListType[];
};

export const WsContext = createContext<WsContextType>(null!);

export const useWs = () => useContext(WsContext);
