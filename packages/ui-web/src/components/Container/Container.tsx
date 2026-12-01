import { forwardRef, type HTMLAttributes } from "react";

export type ContainerDevice = "desktop" | "mobile";
export type ContainerSize = "full" | "narrow" | "default" | "wide";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  device?: ContainerDevice;
  /**
   * Caps and centres the content: `narrow` (`layout/container/narrow`), `default`
   * (`layout/container/default`) or `wide` (`layout/container/wide`). `full` has no maximum width.
   */
  size?: ContainerSize;
}

/** Applies the device page gutter (desktop `layout/scale/xl`, mobile `layout/scale/xs`) and an optional maximum width. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { children, className, device = "desktop", size = "full", ...props },
  ref
) {
  const classNames = ["ads-container", `device-${device}`, `size-${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...props} ref={ref} className={classNames} data-device={device} data-size={size}>
      {children}
    </div>
  );
});
