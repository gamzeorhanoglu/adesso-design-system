import { forwardRef, type HTMLAttributes } from "react";

export type ContainerDevice = "desktop" | "mobile";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  device?: ContainerDevice;
}

/**
 * Applies the horizontal padding of the target device (desktop `layout/scale/xl`,
 * mobile `layout/scale/xs`). It sets no maximum width; the consuming application decides it.
 */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { children, className, device = "desktop", ...props },
  ref
) {
  const classNames = ["ads-container", `device-${device}`, className].filter(Boolean).join(" ");

  return (
    <div {...props} ref={ref} className={classNames} data-device={device}>
      {children}
    </div>
  );
});
