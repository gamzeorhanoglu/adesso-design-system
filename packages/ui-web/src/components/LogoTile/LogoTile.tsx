import type { HTMLAttributes } from "react";
import { LogoAsset } from "../LogoAsset/LogoAsset";

export type LogoTileState = "default" | "hover";

export interface LogoTileProps extends HTMLAttributes<HTMLDivElement> {
  alt?: string;
  logoSrc?: string;
  state?: LogoTileState;
}

export function LogoTile({ alt, className, logoSrc, state = "default", ...props }: LogoTileProps) {
  const classNames = ["ads-logo-tile", `state-${state}`, className].filter(Boolean).join(" ");

  return (
    <div {...props} className={classNames} data-state={state}>
      <LogoAsset alt={alt} src={logoSrc} />
    </div>
  );
}
