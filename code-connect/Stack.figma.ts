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
const align = instance.getEnum("Align", {
  stretch: "",
  start: ' align="start"',
  center: ' align="center"',
  end: ' align="end"',
  baseline: ' align="baseline"'
}) ?? "";
const justify = instance.getEnum("Justify", {
  start: "",
  center: ' justify="center"',
  end: ' justify="end"',
  between: ' justify="between"'
}) ?? "";
const wrap = instance.getEnum("Wrap", {
  false: "",
  true: " wrap"
}) ?? "";

export default {
  example: figma.code`<Stack direction="${direction}" gap="${gap}"${align}${justify}${wrap}>
  {/* content */}
</Stack>`,
  imports: ['import { Stack } from "@ads/ui-web"'],
  id: "ads-stack",
  metadata: {
    nestable: false,
    props: {}
  }
};
