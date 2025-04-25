export type ItemType = {
  id: string;
  listId: string;
  label: string;
  checked: boolean;
};

export type ListType = {
  id: string;
  items: ItemType[];
  title: string;
  createdAt: Date;
};
