// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5423-3401
// source=packages/ui-web/src/components/CardKpi/CardKpi.tsx
// component=CardKpi
import figma from "figma";

const instance = figma.selectedInstance;
const amount = instance.getEnum("Amount", { single: "single", multiple: "multiple" }) ?? "single";
const showMore = instance.getBoolean("Show More");
const showIncrease = instance.getBoolean("Show Increase");
const showDecrease = instance.getBoolean("Show Decrease");
// The Figma toggles are independent, but a product metric has one direction.
// If both are enabled in the source instance, require a deliberate choice.
const trend = showIncrease === showDecrease ? "none" : showIncrease ? "increase" : "decrease";
const metrics = amount === "multiple"
  ? `[{ trend: "${trend}" }, { trend: "${trend}" }, { trend: "${trend}" }]`
  : `[{ trend: "${trend}" }]`;

export default {
  example: figma.code`<CardKpi
  amount="${amount}"
  ${showMore ? "" : "showMore={false}"}
  metrics={${metrics}}
/>`,
  imports: ['import { CardKpi } from "@ads/ui-web"'],
  id: "ads-card-kpi",
  metadata: {
    nestable: true,
    props: {
      amount,
      trend
    }
  }
};
