// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5687-661
// source=packages/ui-web/src/components/GridItem/GridItem.tsx
// component=GridItem
import figma from "figma";

const instance = figma.selectedInstance;
const span = instance.getEnum("Span", {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
  "7": "7",
  "8": "8",
  "9": "9",
  "10": "10",
  "11": "11",
  "12": "12"
}) ?? "1";

export default {
  example: figma.code`<GridItem span={${span}}>
  {/* content */}
</GridItem>`,
  imports: ['import { GridItem } from "@ads/ui-web"'],
  id: "ads-grid-item",
  metadata: {
    nestable: true,
    props: {}
  }
};
