import { useCallback, useState } from "react";

export type TableSortDirection = "default" | "ascending" | "descending";

export interface UseTableHeaderSortOptions {
  defaultSort?: TableSortDirection;
  onSortChange?: (sort: TableSortDirection) => void;
  sort?: TableSortDirection;
}

const nextSort: Record<TableSortDirection, TableSortDirection> = {
  default: "ascending",
  ascending: "descending",
  descending: "default"
};

export function useTableHeaderSort({
  defaultSort = "default",
  onSortChange,
  sort
}: UseTableHeaderSortOptions) {
  const [uncontrolledSort, setUncontrolledSort] = useState<TableSortDirection>(defaultSort);
  const resolvedSort = sort ?? uncontrolledSort;

  const cycleSort = useCallback(() => {
    const next = nextSort[resolvedSort];
    if (sort === undefined) setUncontrolledSort(next);
    onSortChange?.(next);
  }, [onSortChange, resolvedSort, sort]);

  return {
    ariaSort: (resolvedSort === "default" ? "none" : resolvedSort) as "none" | "ascending" | "descending",
    cycleSort,
    sort: resolvedSort
  };
}
