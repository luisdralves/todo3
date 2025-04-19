import { useMemo } from 'react';
import { Button } from '../../atoms/button';
import { useWs } from '../../../context/ws';
import { useTitles } from '../../../hooks/use-titles';
import { ListGrid } from '../../organisms/list-grid';
import { useWidth } from '../../../hooks/use-width';
import styles from './styles.module.css';

export const HomePage = () => {
  const { addList } = useWs();
  const { widthCh, columns } = useWidth();
  const listWidthCh = useMemo(() => Math.ceil(widthCh / columns - 1 * (columns - 1)), [columns, widthCh]);
  const title = useTitles(widthCh);

  return (
    <>
      <h1 className={styles.title}>{title}</h1>

      <Button hasBorder onClick={addList}>
        Add list
      </Button>

      <ListGrid columns={columns} listWidthCh={listWidthCh} />
    </>
  );
};
