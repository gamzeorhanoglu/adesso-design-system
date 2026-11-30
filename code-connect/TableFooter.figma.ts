// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=2991-218
// source=packages/ui-web/src/components/TableFooter/TableFooter.tsx
// component=TableFooter
import figma from "figma";

const instance = figma.selectedInstance;
const type = instance.getEnum("Type", { pagination: "pagination", summary: "summary" }) ?? "pagination";
const summary = instance.getString("Summary");

export default {
  example: figma.code`<TableFooter type="${type}" ${summary ? figma.code`summary="${summary}"` : ""} />`,
  imports: ['import { TableFooter } from "@ads/ui-web"'],
  id: "ads-table-footer",
  metadata: {
    nestable: true,
    props: { pagination: "ads-pagination" }
  }
};
