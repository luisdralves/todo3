import { useAutoAnimate } from '@formkit/auto-animate/react';
import { List } from '../../molecules/list';
import { useStableListIds } from '../../../hooks/use-stable-list-ids';

type Props = {
  columns: number;
  listWidthCh: number;
};

export const ListGrid = ({ columns, listWidthCh }: Props) => {
  const [ref] = useAutoAnimate();
  const listIds = useStableListIds();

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
