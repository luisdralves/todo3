import { useMemo } from 'react';
import { Button } from '../../atoms/button';
import { useWs } from '../../../context/ws';
import { ListGrid } from '../../organisms/list-grid';

export const HomePage = ({ columns, widthCh }: { columns: number; widthCh: number }) => {
  const { addList } = useWs();
  const listWidthCh = useMemo(() => Math.ceil(widthCh / columns - 1 * (columns - 1)), [columns, widthCh]);

  return (
    <>
      <Button hasBorder onClick={addList}>
        Add list
      </Button>

      <form action='/api/logout' method='POST'>
        <Button hasBorder type='submit'>
          Logout
        </Button>
      </form>

      <ListGrid columns={columns} listWidthCh={listWidthCh} />
    </>
  );
};
