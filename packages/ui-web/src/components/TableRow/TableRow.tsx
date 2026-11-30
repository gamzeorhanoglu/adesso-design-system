import type { HTMLAttributes } from "react";
import { TableCell } from "../TableCell/TableCell";

export type TableRowState = "default" | "hover" | "selected" | "disabled";

export interface TableRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  disabled?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  selectLabel?: string;
  selectable?: boolean;
  selected?: boolean;
  state?: TableRowState;
}

export function TableRow({
  children,
  className,
  disabled = false,
  onSelectedChange,
  selectLabel = "Select row",
  selectable = true,
  selected = false,
  state,
  ...props
}: TableRowProps) {
  const resolvedState: TableRowState = disabled ? "disabled" : selected ? "selected" : (state ?? "default");
  const classNames = ["ads-table-row", `state-${resolvedState}`, className].filter(Boolean).join(" ");

  return (
    <div
      role="row"
      {...props}
      aria-disabled={disabled || undefined}
      aria-selected={selectable ? selected : undefined}
      className={classNames}
      data-state={resolvedState}
    >
      {selectable ? (
        <TableCell
          checkboxLabel={selectLabel}
          checked={selected}
          disabled={disabled}
          onCheckedChange={(event) => onSelectedChange?.(event.target.checked)}
          type="checkbox"
        />
      ) : null}
      {children}
    </div>
  );
}
