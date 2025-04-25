import { Button } from '../../atoms/button';
import { Item } from '../item';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { bdcHorizontal, bdcVertical, getBdcHorizontalBorder } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';
import { useMemo } from 'react';

type Props = {
  id: string;
  listWidthCh: number;
};

export const List = ({ listWidthCh, id }: Props) => {
  const [ref] = useAutoAnimate();
  const { state, deleteList, addItem } = useWs();
  const list = useMemo(() => state.lists.get(id), [state.lists, id]);

  if (!list) {
    return null;
  }

  return (
    <div key={list.id} style={{ width: listWidthCh + 'ch', overflow: 'hidden' }}>
      <div>{getBdcHorizontalBorder(listWidthCh, 'top')}</div>

      <div className={styles.header}>
        <span>{bdcVertical} </span>
        <h2>{list.title}</h2>
        <Button onClick={() => deleteList(list.id)}> X </Button>
        <span>{bdcVertical}</span>
      </div>

      <div>{getBdcHorizontalBorder(listWidthCh, 'middle')}</div>

      <div ref={ref}>
        {list.itemIds.map(itemId => (
          <Item key={itemId} id={itemId} />
        ))}
      </div>

      <div className={styles.addItemRow}>
        <span>
          {bdcVertical} {bdcHorizontal}{' '}
        </span>
        <Button onClick={() => addItem(list.id)}>Add item</Button>
        <span />
        <span> {bdcVertical}</span>
      </div>

      <div className={styles.dateRow}>
        <span>{bdcVertical} </span>
        <i>{list.createdAt.toLocaleDateString()}</i>
        <span> {bdcVertical}</span>
      </div>

      <div>{getBdcHorizontalBorder(listWidthCh, 'bottom')}</div>
    </div>
  );
};
