import { forwardRef, type HTMLAttributes } from "react";

export type GridItemSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of `Grid` columns the item covers. Intended for `<Grid columns={12}>`. */
  span?: GridItemSpan;
}

/** A `Grid` child that spans several columns. */
export const GridItem = forwardRef<HTMLDivElement, GridItemProps>(function GridItem(
  { children, className, span = 1, ...props },
  ref
) {
  const classNames = ["ads-grid-item", `span-${span}`, className].filter(Boolean).join(" ");

  return (
    <div {...props} ref={ref} className={classNames} data-span={span}>
      {children}
    </div>
  );
});
