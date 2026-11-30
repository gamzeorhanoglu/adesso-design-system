import type { HTMLAttributes, ReactNode } from "react";

export interface PartnerLogoGridProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** Wrapping, centered grid of `LogoTile`s; tiles reflow to fewer columns at narrower widths. */
export function PartnerLogoGrid({ children, className, ...props }: PartnerLogoGridProps) {
  const classNames = ["ads-partner-logo-grid", className].filter(Boolean).join(" ");

  return (
    <div {...props} className={classNames}>
      {children}
    </div>
  );
}
