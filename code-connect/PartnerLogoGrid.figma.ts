// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2948-2420
// source=packages/ui-web/src/components/PartnerLogoGrid/PartnerLogoGrid.tsx
// component=PartnerLogoGrid
import figma from "figma";

export default {
  example: figma.code`<PartnerLogoGrid>
  <LogoTile alt="Partner name" logoSrc={partnerLogo} />
</PartnerLogoGrid>`,
  imports: ['import { LogoTile, PartnerLogoGrid } from "@ads/ui-web"'],
  id: "ads-partner-logo-grid",
  metadata: {
    nestable: false,
    props: {
      tiles: "ads-logo-tile"
    }
  }
};
