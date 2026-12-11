import { ArrowDownIcon, ArrowUpIcon } from "@ads/icons";
import type { HTMLAttributes } from "react";
import { useTableHeaderSort, type TableSortDirection } from "../../hooks/useTableHeaderSort";

export type TableHeaderCellSort = TableSortDirection | "actions";

export interface TableHeaderCellProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  defaultSort?: TableSortDirection;
  label?: string;
  onSortChange?: (sort: TableSortDirection) => void;
  sort?: TableHeaderCellSort;
  sortable?: boolean;
}

export function TableHeaderCell({
  className,
  defaultSort,
  label = "Column label",
  onSortChange,
  sort,
  sortable = false,
  ...props
}: TableHeaderCellProps) {
  const isActions = sort === "actions";
  const sorting = useTableHeaderSort({
    defaultSort,
    onSortChange,
    sort: isActions ? undefined : sort
  });
  const interactive = !isActions && (sortable || sorting.sort !== "default" || onSortChange !== undefined);
  const classNames = ["ads-table-header-cell", isActions ? "is-actions" : null, className]
    .filter(Boolean)
    .join(" ");
  const content = (
    <>
      <span className="ads-table-header-cell-label">{isActions && label === "Column label" ? "Actions" : label}</span>
      {sorting.sort === "ascending" && !isActions ? <ArrowUpIcon size="sm" /> : null}
      {sorting.sort === "descending" && !isActions ? <ArrowDownIcon size="sm" /> : null}
    </>
  );

  return (
    <div
      role="columnheader"
      {...props}
      aria-sort={isActions || !interactive ? undefined : sorting.ariaSort}
      className={classNames}
      data-sort={isActions ? "actions" : sorting.sort}
    >
      {interactive ? (
        <button className="ads-table-header-cell-button" onClick={sorting.cycleSort} type="button">
          {content}
        </button>
      ) : (
        content
      )}
    </div>
  );
}
