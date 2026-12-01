// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5683-202
// source=packages/ui-web/src/components/Section/Section.tsx
// component=Section
import figma from "figma";

const instance = figma.selectedInstance;
const surface = instance.getEnum("Surface", {
  base: "base",
  surface: "surface",
  raised: "raised",
  inset: "inset"
}) ?? "base";
const spacing = instance.getEnum("Spacing", {
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl"
}) ?? "md";

export default {
  example: figma.code`<Section surface="${surface}" spacing="${spacing}" aria-label="Section name">
  <Container>
    {/* content */}
  </Container>
</Section>`,
  imports: ['import { Container, Section } from "@ads/ui-web"'],
  id: "ads-section",
  metadata: {
    nestable: false,
    props: {}
  }
};
