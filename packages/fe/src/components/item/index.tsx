import { Button } from '../core/button';
import { Input } from '../core/input';
import { ItemType } from '../../types';

type Props = ItemType & {
  listId: string;
  updateItem: (listId: string, itemId: string, item: ItemType) => void;
  deleteItem: (listId: string, itemId: string) => void;
};

export const Item = ({ listId, updateItem, deleteItem, ...item }: Props) => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content) 1fr max-content' }}>
      <span>|</span>
      <Button onClick={() => updateItem(listId, item.id, { ...item, checked: !item.checked })}>
        {' '}
        {item.checked ? 'X' : 'O'}{' '}
      </Button>
      <div style={{ overflow: 'hidden' }}>
        <Input
          className='itemLabel'
          type='text'
          value={item.label}
          onChange={({ target }) => updateItem(listId, item.id, { ...item, label: target.value })}
          style={{ width: '100%' }}
        />
      </div>
      <span> |</span>
    </div>
  );
};
