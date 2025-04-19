import { Button } from '../../atoms/button';
import { ListType } from '../../../types';
import { Item } from '../item';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { bdcHorizontal, bdcVertical, getBdcHorizontalBorder } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';

type Props = ListType & {
  listWidthCh: number;
};

export const List = ({ listWidthCh, ...list }: Props) => {
  const { deleteList, addItem } = useWs();
  const [ref] = useAutoAnimate();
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
        {list.items.map(item => (
          <Item key={item.id} {...item} />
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
        <i>{new Date(list.createdAt).toLocaleDateString()}</i>
        <span> {bdcVertical}</span>
      </div>

      <div>{getBdcHorizontalBorder(listWidthCh, 'bottom')}</div>
    </div>
  );
};
