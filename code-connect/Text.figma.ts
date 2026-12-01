// url=https://www.figma.com/design/amS8gweXJwZXhCNWE8tB1o/ADS?node-id=5687-718
// source=packages/ui-web/src/components/Text/Text.tsx
// component=Text
import figma from "figma";

const instance = figma.selectedInstance;
const variant = instance.getEnum("Variant", {
  "heading-3xl": "heading-3xl",
  "heading-2xl": "heading-2xl",
  "heading-xl": "heading-xl",
  "heading-lg": "heading-lg",
  "heading-md": "heading-md",
  "heading-sm": "heading-sm",
  "heading-xs": "heading-xs",
  "body-lg-regular": "body-lg-regular",
  "body-lg-medium": "body-lg-medium",
  "body-lg-bold": "body-lg-bold",
  "body-md-regular": "body-md-regular",
  "body-md-medium": "body-md-medium",
  "body-md-bold": "body-md-bold",
  "body-sm-regular": "body-sm-regular",
  "body-sm-medium": "body-sm-medium",
  "body-sm-bold": "body-sm-bold",
  "body-xs-regular": "body-xs-regular",
  "body-xs-medium": "body-xs-medium",
  "body-xs-bold": "body-xs-bold",
  "label-lg-standard": "label-lg-standard",
  "label-lg-loose": "label-lg-loose",
  "label-md-standard": "label-md-standard",
  "label-md-loose": "label-md-loose",
  "label-sm-standard": "label-sm-standard",
  "label-sm-loose": "label-sm-loose",
  "caption-regular": "caption-regular",
  "caption-medium": "caption-medium",
  "caption-bold": "caption-bold"
}) ?? "body-md-regular";
const content = instance.getString("Content");

export default {
  example: figma.code`<Text variant="${variant}">${content}</Text>`,
  imports: ['import { Text } from "@ads/ui-web"'],
  id: "ads-text",
  metadata: {
    nestable: true,
    props: {}
  }
};
