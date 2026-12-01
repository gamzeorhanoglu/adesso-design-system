// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5683-137
// source=packages/ui-web/src/components/Container/Container.tsx
// component=Container
import figma from "figma";

const instance = figma.selectedInstance;
const device = instance.getEnum("Device", {
  desktop: "desktop",
  mobile: "mobile"
}) ?? "desktop";
const size = instance.getEnum("Size", {
  full: "",
  narrow: ' size="narrow"',
  default: ' size="default"',
  wide: ' size="wide"'
}) ?? "";

export default {
  example: figma.code`<Container device="${device}"${size}>
  {/* content */}
</Container>`,
  imports: ['import { Container } from "@ads/ui-web"'],
  id: "ads-container",
  metadata: {
    nestable: false,
    props: {}
  }
};
