// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5683-137
// source=packages/ui-web/src/components/Container/Container.tsx
// component=Container
import figma from "figma";

const instance = figma.selectedInstance;
const device = instance.getEnum("Device", {
  desktop: "desktop",
  mobile: "mobile"
}) ?? "desktop";

export default {
  example: figma.code`<Container device="${device}">
  {/* content */}
</Container>`,
  imports: ['import { Container } from "@ads/ui-web"'],
  id: "ads-container",
  metadata: {
    nestable: false,
    props: {}
  }
};
