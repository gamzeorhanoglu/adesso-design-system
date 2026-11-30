import type { HTMLAttributes } from "react";
import { TableCell } from "../TableCell/TableCell";

export interface TableHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  checked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  selectLabel?: string;
  selectable?: boolean;
}

export function TableHeader({
  checked = false,
  children,
  className,
  indeterminate = false,
  onCheckedChange,
  selectLabel = "Select all rows",
  selectable = true,
  ...props
}: TableHeaderProps) {
  const classNames = ["ads-table-header", className].filter(Boolean).join(" ");

  return (
    <div role="row" {...props} className={classNames}>
      {selectable ? (
        <TableCell
          checkboxLabel={selectLabel}
          checked={checked}
          indeterminate={indeterminate}
          onCheckedChange={(event) => onCheckedChange?.(event.target.checked)}
          role="columnheader"
          type="checkbox"
        />
      ) : null}
      {children}
    </div>
  );
}
