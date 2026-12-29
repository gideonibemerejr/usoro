import React from "react";
import { Checkbox } from "@usoro/ui/checkbox";
export default { title: "Components/Checkbox", component: Checkbox };
export const Default = { args: { children: "Show my name on my profile" } };
export const Selected = { args: { ...Default.args, defaultSelected: true } };
export const Disabled = { args: { ...Default.args, isDisabled: true } };
export const SelectedDisabled = {
  args: { ...Selected.args, isDisabled: true },
};
export const StateClasses = {
  render: () => (
    <Checkbox
      className={({ isSelected }) =>
        isSelected ? "usoro:font-semibold" : "usoro:text-muted"
      }
    >
      Show my name on my profile
    </Checkbox>
  ),
};
