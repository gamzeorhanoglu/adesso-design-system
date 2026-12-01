// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5683-273
// source=packages/ui-web/src/components/Stack/Stack.tsx
// component=Stack
import figma from "figma";

const instance = figma.selectedInstance;
const direction = instance.getEnum("Direction", {
  vertical: "vertical",
  horizontal: "horizontal"
}) ?? "vertical";
const gap = instance.getEnum("Gap", {
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl"
}) ?? "md";

export default {
  example: figma.code`<Stack direction="${direction}" gap="${gap}">
  {/* content */}
</Stack>`,
  imports: ['import { Stack } from "@ads/ui-web"'],
  id: "ads-stack",
  metadata: {
    nestable: false,
    props: {}
  }
};
