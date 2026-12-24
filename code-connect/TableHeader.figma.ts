// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2988-2508
// source=packages/ui-web/src/components/TableHeader/TableHeader.tsx
// component=TableHeader
import figma from "figma";

const instance = figma.selectedInstance;
const cells = instance.findConnectedInstances(
  (node) => node.codeConnectId() === "ads-table-header-cell"
);

export default {
  example: figma.code`<TableHeader>
  ${cells[0]?.executeTemplate().example}
  ${cells[1]?.executeTemplate().example}
  ${cells[2]?.executeTemplate().example}
  ${cells[3]?.executeTemplate().example}
  ${cells[4]?.executeTemplate().example}
  ${cells[5]?.executeTemplate().example}
</TableHeader>`,
  imports: ['import { TableHeader } from "@ads/ui-web"'],
  id: "ads-table-header",
  metadata: {
    nestable: true,
    props: { cells: "ads-table-header-cell" }
  }
};
