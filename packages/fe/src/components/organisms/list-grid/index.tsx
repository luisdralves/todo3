import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from '../../molecules/list';
import { useWs } from '../../../context/ws';

type Props = {
  columns: number;
  listWidthCh: number;
};

export const ListGrid = ({ columns, listWidthCh }: Props) => {
  const { state } = useWs();
  const [ref] = useAutoAnimate();

  return (
    <div
      ref={ref}
      style={{ display: 'grid', gap: 12, gridTemplateColumns: `repeat(${columns}, minmax(${listWidthCh}ch, 1fr))` }}
    >
      {state.map(list => (
        <List key={list.id} {...list} listWidthCh={listWidthCh} />
      ))}
    </div>
  );
};
