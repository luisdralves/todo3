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
  const { deleteList, addItem, updateList, cleanupList, state } = useWs();
  const list = useStableList(id);

  const hasCheckedItems = list?.itemIds.some(id => state.items.get(id)?.checked);

  if (!list) {
    return null;
  }

  return (
    <div key={list.id} style={{ width: `${listWidthCh}ch`, overflow: 'hidden' }}>
      <div className={styles.border}>{getBdcHorizontalBorder(listWidthCh, 'top')}</div>

      <div className={styles.header}>
        <span className={styles.border}>{bdcVertical} </span>
        <Input
          autoFocus={!list.title?.length}
          autoCapitalize='words'
          type='text'
          value={list.title}
          onChange={({ target }) => updateList(list.id, target.value)}
          style={{ width: `${listWidthCh - (hasCheckedItems ? 13 : 6)}ch` }}
        />
        {hasCheckedItems && (
          <Button onClick={() => cleanupList(list.id)} className={styles.clearButton}>
            [clear]
          </Button>
        )}
        <Button onClick={() => deleteList(list.id)} className={styles.deleteButton}>
          {' X '}
        </Button>
        <span className={styles.border}>{bdcVertical}</span>
      </div>

      <div className={styles.border}>{getBdcHorizontalBorder(listWidthCh, 'middle')}</div>

      <div ref={ref}>
        {list.itemIds.map(itemId => (
          <Item key={itemId} id={itemId} listWidthCh={listWidthCh} />
        ))}
      </div>

      <div className={styles.addItemRow}>
        <span className={styles.border}>{bdcVertical}</span>
        <Button className={styles.addItemButton} onClick={() => addItem(list.id)}>
          {'[]'}
        </Button>
        <span />
        <span className={styles.border}> {bdcVertical}</span>
      </div>

      <div className={styles.dateRow}>
        <span className={styles.border}>{bdcVertical} </span>
        <i>{list.createdAt.toLocaleDateString()}</i>
        <span className={styles.border}> {bdcVertical}</span>
      </div>

      <div className={styles.border}>{getBdcHorizontalBorder(listWidthCh, 'bottom')}</div>
    </div>
  );
};
