import { forwardRef, type HTMLAttributes } from "react";

export type StackDirection = "vertical" | "horizontal";
export type StackGap = "xs" | "sm" | "md" | "lg" | "xl";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: StackDirection;
  gap?: StackGap;
}

/** Arranges children in one direction with a `layout/scale` gap. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { children, className, direction = "vertical", gap = "md", ...props },
  ref
) {
  const classNames = ["ads-stack", `direction-${direction}`, `gap-${gap}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...props} ref={ref} className={classNames} data-direction={direction} data-gap={gap}>
      {children}
    </div>
  );
});
