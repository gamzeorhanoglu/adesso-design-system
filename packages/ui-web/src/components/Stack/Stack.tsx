import { forwardRef, type HTMLAttributes } from "react";

export type StackDirection = "vertical" | "horizontal";
export type StackGap = "xs" | "sm" | "md" | "lg" | "xl";
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type StackJustify = "start" | "center" | "end" | "between";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: StackDirection;
  gap?: StackGap;
  /** Cross-axis alignment of the children. */
  align?: StackAlign;
  /** Main-axis distribution of the children. `between` pushes the first and last child apart. */
  justify?: StackJustify;
  /** Lets children flow onto a new line when they do not fit. */
  wrap?: boolean;
}

/** Arranges children in one direction with a `layout/scale` gap. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  {
    align = "stretch",
    children,
    className,
    direction = "vertical",
    gap = "md",
    justify = "start",
    wrap = false,
    ...props
  },
  ref
) {
  const classNames = [
    "ads-stack",
    `direction-${direction}`,
    `gap-${gap}`,
    `align-${align}`,
    `justify-${justify}`,
    wrap && "wrap",
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      {...props}
      ref={ref}
      className={classNames}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap || undefined}
    >
      {children}
    </div>
  );
});
