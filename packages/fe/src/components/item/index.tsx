import { Button } from '../core/button';
import { Input } from '../core/input';
import { ItemType } from '../../types';
import { bdcHorizontal, bdcVertical } from '../../core/box-drawing-chars';

type Props = ItemType & {
  updateItem: (itemId: string, label?: string, checked?: boolean) => void;
  deleteItem: (itemId: string) => void;
};

export const Item = ({ updateItem, deleteItem, ...item }: Props) => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content) 1fr repeat(2, max-content)' }}>
      <span>{bdcVertical}</span>
      <Button onClick={() => updateItem(item.id, undefined, !item.checked)} style={{ width: 12 * 3 }}>
        {item.checked ? '√' : 'O'}
      </Button>
      <div style={{ overflow: 'hidden', position: 'relative' }}>
        <Input
          className='itemLabel'
          type='text'
          value={item.label}
          onChange={({ target }) => updateItem(item.id, target.value)}
          style={{ width: '100%' }}
        />
        {item.checked && (
          <b style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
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
