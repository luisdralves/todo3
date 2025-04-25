import { useMemo } from 'react';
import { useWs } from '../context/ws';

export function useStableList(id: string) {
  const { state } = useWs();
  const list = useMemo(() => state.lists.get(id), [state.lists, id]);

  return useMemo(() => {
    if (!list) return null;
    return {
      id: list.id,
      title: list.title,
      createdAt: list.createdAt,
      itemIds: list.itemIds,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list?.id, list?.title, list?.createdAt, list?.itemIds.join(',')]);
}
