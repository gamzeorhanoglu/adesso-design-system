import { forwardRef, type HTMLAttributes } from "react";

export type GridColumns = 1 | 2 | 3 | 4;
export type GridGap = "sm" | "md" | "lg";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Equal-width columns. Use 1 on mobile. */
  columns?: GridColumns;
  gap?: GridGap;
}

/** Places children in equal-width columns with a `layout/scale` row and column gap. */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { children, className, columns = 3, gap = "md", ...props },
  ref
) {
  const classNames = ["ads-grid", `columns-${columns}`, `gap-${gap}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...props} ref={ref} className={classNames} data-columns={columns} data-gap={gap}>
      {children}
    </div>
  );
});
