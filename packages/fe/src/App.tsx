import { useEffect, useMemo, useState } from 'react';
import { Button } from './components/core/button';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from './components/list';
import { useWs } from './hooks/use-ws';

const title = ` _____         _         _____  _____ 
|_   _|       | |       |____ ||  _  |
  | | ___   __| | ___       / /| |/' |
  | |/ _ \\ / _\` |/ _ \\      \\ \\|  /| |
  | | (_) | (_| | (_) | .___/ /\\ |_/ /
  \\_/\\___/ \\__,_|\\___/  \\____(_)\\___/`;

function App() {
  const { addList, deleteList, updateList, addItem, deleteItem, updateItem, state } = useWs();
  const [ref] = useAutoAnimate();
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

  console.log(state);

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
