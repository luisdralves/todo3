import { useMemo } from 'react';
import { Button } from '../../atoms/button';
import { useWs } from '../../../context/ws';
import { ListGrid } from '../../organisms/list-grid';
import styles from './styles.module.css';

export const HomePage = ({ columns, widthCh }: { columns: number; widthCh: number }) => {
  const { addList, logout } = useWs();
  const listWidthCh = useMemo(() => Math.ceil(widthCh / columns - 1 * (columns - 1)), [columns, widthCh]);

  return (
    <>
      <div className={styles.actions}>
        <Button hasBorder onClick={addList}>
          Add list
        </Button>

        <Button hasBorder onClick={logout}>
          Logout
        </Button>
      </div>

      <ListGrid columns={columns} listWidthCh={listWidthCh} />
    </>
  );
};
