import { Button } from '../../atoms/button';
import { Input } from '../../atoms/input';
import { bdcHorizontal, bdcVertical } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';
import { useMemo } from 'react';

export const Item = ({ id }: { id: string }) => {
  const { state, updateItem, deleteItem } = useWs();
  const item = useMemo(() => state.items.get(id), [state.items, id]);

  if (!item) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <span>{bdcVertical}</span>

      <Button onClick={() => updateItem(item.id, undefined, !item.checked)} style={{ width: 12 * 3 }}>
        {item.checked ? '√' : 'O'}
      </Button>

      <div className={styles.inputWrapper}>
        <Input
          className='itemLabel'
          type='text'
          value={item.label}
          onChange={({ target }) => updateItem(item.id, target.value)}
        />

        {item.checked && (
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
