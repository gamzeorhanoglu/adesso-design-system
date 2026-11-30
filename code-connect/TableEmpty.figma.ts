// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2996-3110
// source=packages/ui-web/src/components/TableEmpty/TableEmpty.tsx
// component=TableEmpty
import figma from "figma";

const instance = figma.selectedInstance;
const type = instance.getEnum("Type", { "no-results": "no-results", "no-items": "no-items", error: "error" }) ?? "no-results";

export default {
  example: figma.code`<TableEmpty type="${type}" />`,
  imports: ['import { TableEmpty } from "@ads/ui-web"'],
  id: "ads-table-empty",
  metadata: {
    nestable: true,
    props: { type }
  }
};
