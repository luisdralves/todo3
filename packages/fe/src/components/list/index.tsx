import { Button } from '../core/button';
import { ListType } from '../../types';
import { Item } from '../item';
import { useAutoAnimate } from '@formkit/auto-animate/react';

type Props = ListType & {
  deleteList: (listId: string) => void;
  updateItem: (itemId: string, label?: string, checked?: boolean) => void;
  deleteItem: (itemId: string) => void;
  addItem: (listId: string) => void;
  horizontalBorder: string;
  listWidthCh: number;
};

export const List = ({
  deleteList,
  updateItem,
  deleteItem,
  addItem,
  horizontalBorder,
  listWidthCh,
  ...list
}: Props) => {
  const [ref] = useAutoAnimate();
  return (
    <div key={list.id} style={{ width: listWidthCh + 'ch', overflow: 'hidden' }}>
      <div>{horizontalBorder}</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr repeat(2, max-content)' }}>
        <span>| </span>
        <h2>{list.title}</h2>
        <Button onClick={() => deleteList(list.id)}> X </Button>
        <span>|</span>
      </div>

      <div>{horizontalBorder}</div>

      <div ref={ref}>
        {list.items.map(item => (
          <Item key={item.id} updateItem={updateItem} deleteItem={deleteItem} {...item} />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'max-content max-content 1fr max-content' }}>
        <span>| - </span>
        <Button onClick={() => addItem(list.id)} style={{ textDecoration: 'underline' }}>
          Add item
        </Button>
        <span />
        <span> |</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr max-content max-content' }}>
        <span>| </span>
        <i>{new Date(list.createdAt).toLocaleDateString()}</i>
        <span> |</span>
      </div>

      <div>{horizontalBorder}</div>
    </div>
  );
};
