import { useEffect, useMemo, useState } from 'react';
import { Button } from './components/core/button';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from './components/list';
import { ItemType, ListType } from './types';

const initialState: ListType[] = [
  {
    id: '1',
    items: [
      { id: '1', label: 'Item 1', checked: false },
      { id: '2', label: 'Item 2', checked: false },
      { id: '3', label: 'Item 3', checked: false },
    ],
    title: 'List 1',
    createdAt: new Date(),
  },
  {
    id: '2',
    items: [
      { id: '4', label: 'Item 4', checked: false },
      { id: '5', label: 'Item 5', checked: false },
      { id: '6', label: 'Item 6', checked: false },
    ],
    title: 'List 2',
    createdAt: new Date(),
  },
  {
    id: '3',
    items: [
      { id: '7', label: 'Item 7', checked: false },
      { id: '8', label: 'Item 8', checked: false },
      { id: '9', label: 'Item 9', checked: false },
    ],
    title: 'List 3',
    createdAt: new Date(),
  },
];

const title = ` _____         _         _____  _____ 
|_   _|       | |       |____ ||  _  |
  | | ___   __| | ___       / /| |/' |
  | |/ _ \\ / _\` |/ _ \\      \\ \\|  /| |
  | | (_) | (_| | (_) | .___/ /\\ |_/ /
  \\_/\\___/ \\__,_|\\___/  \\____(_)\\___/`;

function App() {
  const [ref] = useAutoAnimate();
  const [state, setState] = useState<ListType[]>(initialState);
  const [widthPx, setWidthPx] = useState(Math.min(1280, window.innerWidth));
  const widthCh = useMemo(() => Math.floor(widthPx / 12), [widthPx]);
  const columns = useMemo(() => Math.ceil(widthCh / (1280 / (12 * 3))), [widthCh]);
  const listWidthCh = useMemo(() => Math.ceil(widthCh / columns - 1 * (columns - 1)), [columns, widthCh]);
  const horizontalBorder = useMemo(() => {
    let string = '+';
    for (let i = 0; i < widthCh / columns - 2 - 1 * (columns - 1); i++) {
      string += '-';
    }
    string += '+';

    return string;
  }, [columns, widthCh]);

  useEffect(() => {
    const handleResize = () => {
      setWidthPx(Math.min(1280, window.innerWidth));
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const addList = () => {
    setState([{ id: window.crypto.randomUUID(), items: [], title: '', createdAt: new Date() }, ...state]);
  };

  const updateList = (listId: string, list: ListType) => {
    setState(state.map(l => (l.id === listId ? list : l)));
  };

  const deleteList = (listId: string) => {
    setState(state.filter(list => list.id !== listId));
  };

  const addItem = (listId: string) => {
    setState(
      state.map(list =>
        list.id === listId ?
          { ...list, items: [...list.items, { id: window.crypto.randomUUID(), label: '', checked: false }] }
        : list,
      ),
    );
  };

  const updateItem = (listId: string, itemId: string, item: ItemType) => {
    setState(
      state.map(list =>
        list.id === listId ? { ...list, items: list.items.map(i => (i.id === itemId ? item : i)) } : list,
      ),
    );
  };

  const deleteItem = (listId: string, itemId: string) => {
    setState(
      state.map(list => (list.id === listId ? { ...list, items: list.items.filter(i => i.id !== itemId) } : list)),
    );
  };

  return (
    <>
      <h1>{title}</h1>

      <Button hasBorder onClick={addList}>
        Add list
      </Button>

      <div
        ref={ref}
        style={{ display: 'grid', gap: 12, gridTemplateColumns: `repeat(${columns}, minmax(${listWidthCh}ch, 1fr))` }}
      >
        {state.map(list => (
          <List
            key={list.id}
            {...list}
            deleteList={deleteList}
            updateItem={updateItem}
            deleteItem={deleteItem}
            addItem={addItem}
            horizontalBorder={horizontalBorder}
            listWidthCh={listWidthCh}
          />
        ))}
      </div>
    </>
  );
}

export default App;
