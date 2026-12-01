// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5683-430
// source=packages/ui-web/src/components/Grid/Grid.tsx
// component=Grid
import figma from "figma";

const instance = figma.selectedInstance;
const columns = instance.getEnum("Columns", {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "6": "6",
  "12": "12"
}) ?? "3";
const gap = instance.getEnum("Gap", {
  sm: "sm",
  md: "md",
  lg: "lg"
}) ?? "md";
const layout = instance.getEnum("Ratio", {
  none: `columns={${columns}}`,
  "8-4": 'ratio="8-4"',
  "4-8": 'ratio="4-8"',
  "9-3": 'ratio="9-3"',
  "3-9": 'ratio="3-9"'
}) ?? `columns={${columns}}`;

export default {
  example: figma.code`<Grid ${layout} gap="${gap}">
  {/* content */}
</Grid>`,
  imports: ['import { Grid } from "@ads/ui-web"'],
  id: "ads-grid",
  metadata: {
    nestable: false,
    props: {}
  }
};
