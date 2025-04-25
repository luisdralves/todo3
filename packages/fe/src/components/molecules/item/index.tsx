import { Button } from '../../atoms/button';
import { Input } from '../../atoms/input';
import { bdcHorizontal, bdcVertical } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';
import { useStableItem } from '../../../hooks/use-stable-item';

export const Item = ({ id, listWidthCh }: { id: string; listWidthCh: number }) => {
  const { updateItem, deleteItem } = useWs();
  const item = useStableItem(id);

  if (!item) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <span>{bdcVertical}</span>

      <Button onClick={() => updateItem(item.id, undefined, !item.checked)} style={{ width: '3ch' }}>
        {item.checked ? '✓' : 'O'}
      </Button>

      <div className={styles.inputWrapper}>
        <Input
          autoFocus={!item.label?.length}
          autoCapitalize='sentences'
          type='text'
          value={item.label}
          onChange={({ target }) => updateItem(item.id, target.value)}
          style={{ width: `${listWidthCh - 8}ch` }}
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

      <Button onClick={() => deleteItem(item.id)}> X </Button>

      <span>{bdcVertical}</span>
    </div>
  );
};
