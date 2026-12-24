// url=https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=6-62
import figma from "figma";
const selected = figma.properties.boolean("Selected");
const disabled = figma.properties.boolean("Disabled");
const label = JSON.stringify(figma.properties.string("Label"));
export default {
  id: "Checkbox",
  imports: ['import { Checkbox } from "@gideonjr/ui/checkbox"'],
  example: figma.code`<Checkbox isSelected={${selected}} onChange={setSelected} isDisabled={${disabled}}>{${label}}</Checkbox>`,
};
