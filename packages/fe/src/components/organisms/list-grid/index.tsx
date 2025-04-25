import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from '../../molecules/list';
import { useStableListIds } from '../../../hooks/use-stable-list-ids';
import styles from './styles.module.css';

type Props = {
  columns: number;
  listWidthCh: number;
};

export const ListGrid = ({ columns, listWidthCh }: Props) => {
  const [ref] = useAutoAnimate();
  const listIds = useStableListIds();

  return (
    <div ref={ref} className={[styles.wrapper, columns === 1 ? styles.center : ''].join(' ')}>
      {listIds.map(id => (
        <List key={id} id={id} listWidthCh={listWidthCh} />
      ))}
    </div>
  );
};
