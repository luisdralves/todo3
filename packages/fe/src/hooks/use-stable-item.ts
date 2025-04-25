import { useMemo } from 'react';
import { useWs } from '../context/ws';

export function useStableItem(id: string) {
  const { state } = useWs();
  const item = useMemo(() => state.items.get(id), [state.items, id]);

  return useMemo(() => {
    if (!item) return null;
    return {
      id: item.id,
      label: item.label,
      checked: item.checked,
      listId: item.listId,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id, item?.label, item?.checked, item?.listId]);
}
