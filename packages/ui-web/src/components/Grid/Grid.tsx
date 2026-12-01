import { forwardRef, type HTMLAttributes } from "react";

export type GridColumns = 1 | 2 | 3 | 4 | 6 | 12;
export type GridGap = "sm" | "md" | "lg";
/** Two-column asymmetric splits on a 12-column basis, e.g. `8-4` is a main column with a side column. */
export type GridRatio = "8-4" | "4-8" | "9-3" | "3-9";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Equal-width columns. Use 12 with `GridItem span` for custom spans; use 1 on mobile. */
  columns?: GridColumns;
  /** Asymmetric two-column split. Overrides `columns`. */
  ratio?: GridRatio;
  gap?: GridGap;
}

/** Places children in columns with a `layout/scale` row and column gap. */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { children, className, columns = 3, gap = "md", ratio, ...props },
  ref
) {
  const classNames = [
    "ads-grid",
    ratio ? `ratio-${ratio}` : `columns-${columns}`,
    `gap-${gap}`,
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      {...props}
      ref={ref}
      className={classNames}
      data-columns={ratio ? undefined : columns}
      data-ratio={ratio}
      data-gap={gap}
    >
      {children}
    </div>
  );
});
