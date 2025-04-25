import { useMemo } from "react";
import { useWs } from "../context/ws";

export function useStableListIds() {
  const { state } = useWs();

  return useMemo(
    () =>
      Array.from(state.lists.values())
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .map(list => list.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [Array.from(state.lists.keys()).join(',')],
  );
}
