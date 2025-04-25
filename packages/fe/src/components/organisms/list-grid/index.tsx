import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from '../../molecules/list';
import { useWs } from '../../../context/ws';
import { useMemo } from 'react';

type Props = {
  columns: number;
  listWidthCh: number;
};

export const ListGrid = ({ columns, listWidthCh }: Props) => {
  const [ref] = useAutoAnimate();
  const { state } = useWs();
  const listIds = useMemo(
    () =>
      Array.from(state.lists.values())
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map(list => list.id),
    [state.lists],
  );

  return (
    <div
      ref={ref}
      style={{ display: 'grid', gap: 12, gridTemplateColumns: `repeat(${columns}, minmax(${listWidthCh}ch, 1fr))` }}
    >
      {listIds.map(id => (
        <List key={id} id={id} listWidthCh={listWidthCh} />
      ))}
    </div>
  );
};
