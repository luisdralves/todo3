import { Button } from '../../atoms/button';
import { Input } from '../../atoms/input';
import { ItemType } from '../../../types';
import { bdcHorizontal, bdcVertical } from '../../../core/box-drawing-chars';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';

export const Item = (item: ItemType) => {
  const { updateItem, deleteItem } = useWs();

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
