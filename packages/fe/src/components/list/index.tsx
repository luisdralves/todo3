import { Button } from '../core/button';
import { ListType } from '../../types';
import { Item } from '../item';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { bdcHorizontal, bdcVertical, getBdcHorizontalBorder } from '../../core/box-drawing-chars';

type Props = ListType & {
  deleteList: (listId: string) => void;
  updateItem: (itemId: string, label?: string, checked?: boolean) => void;
  deleteItem: (itemId: string) => void;
  addItem: (listId: string) => void;
  listWidthCh: number;
};

export const List = ({ deleteList, updateItem, deleteItem, addItem, listWidthCh, ...list }: Props) => {
  const [ref] = useAutoAnimate();
  return (
    <div key={list.id} style={{ width: listWidthCh + 'ch', overflow: 'hidden' }}>
      <div>{getBdcHorizontalBorder(listWidthCh, 'top')}</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr repeat(2, max-content)' }}>
        <span>{bdcVertical} </span>
        <h2>{list.title}</h2>
        <Button onClick={() => deleteList(list.id)}> X </Button>
        <span>{bdcVertical}</span>
      </div>

      <div>{getBdcHorizontalBorder(listWidthCh, 'middle')}</div>

      <div ref={ref}>
        {list.items.map(item => (
          <Item key={item.id} updateItem={updateItem} deleteItem={deleteItem} {...item} />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'max-content max-content 1fr max-content' }}>
        <span>
          {bdcVertical} {bdcHorizontal}{' '}
        </span>
        <Button onClick={() => addItem(list.id)} style={{ textDecoration: 'underline' }}>
          Add item
        </Button>
        <span />
        <span> {bdcVertical}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr max-content max-content' }}>
        <span>{bdcVertical} </span>
        <i>{new Date(list.createdAt).toLocaleDateString()}</i>
        <span> {bdcVertical}</span>
      </div>

      <div>{getBdcHorizontalBorder(listWidthCh, 'bottom')}</div>
    </div>
  );
};
