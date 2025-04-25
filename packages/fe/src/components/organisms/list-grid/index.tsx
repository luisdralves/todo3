import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from '../../molecules/list';
import { useStableListIds } from '../../../hooks/use-stable-list-ids';
import styles from './styles.module.css';
import { useMemo } from 'react';

type Props = {
  columns: number;
  widthCh: number;
};

export const ListGrid = ({ columns, widthCh }: Props) => {
  const [ref] = useAutoAnimate();
  const listIds = useStableListIds();
  const listWidthCh = useMemo(() => Math.ceil(widthCh / columns - 1 * (columns - 1)), [columns, widthCh]);

  return (
    <div
      ref={ref}
      className={styles.wrapper}
      style={{
        columnGap: `${(widthCh - listWidthCh * columns) / (columns - 1)}ch`,
        ...(columns === 1 && { justifyContent: 'center' }),
      }}
    >
      {listIds.map(id => (
        <List key={id} id={id} listWidthCh={listWidthCh} />
      ))}
    </div>
  );
};
