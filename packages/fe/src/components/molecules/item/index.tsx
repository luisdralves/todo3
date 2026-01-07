import { Button } from '../../atoms/button';
import { Input } from '../../atoms/input';
import { bdcHorizontal, bdcVertical } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';
import { useStableItem } from '../../../hooks/use-stable-item';
import { Checkbox } from '../../atoms/checkbox';

export const Item = ({ id, listWidthCh }: { id: string; listWidthCh: number }) => {
  const { updateItem, deleteItem, addItem } = useWs();
  const item = useStableItem(id);

  if (!item) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <span className={styles.border}>{bdcVertical}</span>

      <Checkbox checked={!!item.checked} onChange={() => updateItem(item.id, undefined, !item.checked)} />

      <div className={styles.inputWrapper}>
        <Input
          autoFocus={!item.label?.length}
          autoCapitalize='sentences'
          type='text'
          value={item.label}
          onChange={({ target }) => updateItem(item.id, target.value)}
          onKeyDown={e => e.key === 'Enter' && addItem(item.listId)}
          style={{ width: `${listWidthCh - (item.checked ? 8 : 5)}ch` }}
        />

        {!!item.checked && (
          <b className={styles.strikethrough}>
            {item.label
              .split('')
              .map(() => bdcHorizontal)
              .join('')}
          </b>
        )}
      </div>

      {!!item.checked && (
        <Button className={styles.deleteButton} onClick={() => deleteItem(item.id)}>
          {' X '}
        </Button>
      )}

      <span className={styles.border}>{bdcVertical}</span>
    </div>
  );
};
