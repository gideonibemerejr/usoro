// url=https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=6-36
import figma from "figma";
const state = figma.properties.enum("State", {
  Default: "",
  Disabled: " isDisabled",
  Invalid: " error={validationMessage}",
});
const label = JSON.stringify(figma.properties.string("Label"));
export default {
  id: "TextField",
  imports: ['import { TextField } from "@gideonjr/ui/text-field"'],
  example: figma.code`<TextField label={${label}}${state} />`,
};
