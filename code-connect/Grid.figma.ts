// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5683-430
// source=packages/ui-web/src/components/Grid/Grid.tsx
// component=Grid
import figma from "figma";

const instance = figma.selectedInstance;
const columns = instance.getEnum("Columns", {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4"
}) ?? "3";
const gap = instance.getEnum("Gap", {
  sm: "sm",
  md: "md",
  lg: "lg"
}) ?? "md";

export default {
  example: figma.code`<Grid columns={${columns}} gap="${gap}">
  {/* content */}
</Grid>`,
  imports: ['import { Grid } from "@ads/ui-web"'],
  id: "ads-grid",
  metadata: {
    nestable: false,
    props: {}
  }
};
