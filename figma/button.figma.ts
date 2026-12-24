// url=https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=2-19
import figma from "figma";
const variant = figma.properties.enum("Variant", {
  Primary: "primary",
  Secondary: "secondary",
});
const size = figma.properties.enum("Size", { Medium: "md", Small: "sm" });
const label = JSON.stringify(figma.properties.string("Label"));
export default {
  id: "Button",
  imports: ['import { Button } from "@gideonjr/ui/button"'],
  example: figma.code`<Button variant="${variant}" size="${size}">{${label}}</Button>`,
};
