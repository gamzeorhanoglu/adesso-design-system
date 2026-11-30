import type { HTMLAttributes } from "react";

export interface TableProps extends HTMLAttributes<HTMLDivElement> {
  "aria-label"?: string;
}

/** Container for `TableHeader`, `TableRow`, `TableEmpty` and `TableFooter`. */
export function Table({ children, className, ...props }: TableProps) {
  const classNames = ["ads-table", className].filter(Boolean).join(" ");

  return (
    <div role="table" {...props} className={classNames}>
      {children}
    </div>
  );
}
