import { Button } from '../../atoms/button';
import { Item } from '../item';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { bdcVertical, getBdcHorizontalBorder } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';
import { useStableList } from '../../../hooks/use-stable-list';
import { Input } from '../../atoms/input';

type Props = {
  id: string;
  listWidthCh: number;
};

export const List = ({ listWidthCh, id }: Props) => {
  const [ref] = useAutoAnimate();
  const { deleteList, addItem, updateList } = useWs();
  const list = useStableList(id);

  if (!list) {
    return null;
  }

  return (
    <div key={list.id} style={{ width: `${listWidthCh}ch`, overflow: 'hidden' }}>
      <div>{getBdcHorizontalBorder(listWidthCh, 'top')}</div>

      <div className={styles.header}>
        <span>{bdcVertical} </span>
        <Input
          autoFocus={!list.title?.length}
          autoCapitalize='words'
          type='text'
          value={list.title}
          onChange={({ target }) => updateList(list.id, target.value)}
          style={{ width: `${listWidthCh - 6}ch` }}
        />
        <Button onClick={() => deleteList(list.id)}> X </Button>
        <span>{bdcVertical}</span>
      </div>

      <div>{getBdcHorizontalBorder(listWidthCh, 'middle')}</div>

      <div ref={ref}>
        {list.itemIds.map(itemId => (
          <Item key={itemId} id={itemId} listWidthCh={listWidthCh} />
        ))}
      </div>

      <div className={styles.addItemRow}>
        <span>
          {bdcVertical}
          {'  '}
        </span>
        <Button onClick={() => addItem(list.id)}> + </Button>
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
