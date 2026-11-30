// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2948-36
// source=packages/ui-web/src/components/LogoTile/LogoTile.tsx
// component=LogoTile
import figma from "figma";

const instance = figma.selectedInstance;
const state = instance.getEnum("State", { default: "default", hover: "hover" }) ?? "default";

export default {
  example: figma.code`<LogoTile alt="Partner name" logoSrc={partnerLogo} state="${state}" />`,
  imports: ['import { LogoTile } from "@ads/ui-web"'],
  id: "ads-logo-tile",
  metadata: {
    nestable: true,
    props: {
      logo: "ads-logo-asset",
      runtimeState: state === "hover" ? "hover-is-runtime-managed" : state
    }
  }
};
