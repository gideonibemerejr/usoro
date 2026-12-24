import React from "react";
import { TextField } from "@gideonjr/ui/text-field";
export default { title: "Components/TextField", component: TextField };
export const Default = {
  args: {
    label: "Display name",
    description: "This name appears on your profile.",
    defaultValue: "Gideon Jr.",
  },
};
export const Invalid = {
  args: {
    label: "Display name",
    defaultValue: "G",
    error: "Enter at least two characters.",
  },
};
export const Disabled = { args: { ...Default.args, isDisabled: true } };
