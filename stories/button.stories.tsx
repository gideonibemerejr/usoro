import React from "react";
import { Button } from "@gideonjr/ui/button";
export default { title: "Components/Button", component: Button };
export const Primary = { args: { children: "Save changes" } };
export const Secondary = {
  args: { children: "Cancel", variant: "secondary", size: "sm" },
};
export const Disabled = {
  args: { children: "Save changes", isDisabled: true },
};
export const CustomClasses = {
  args: { children: "Save changes", className: "gj:px-3 gj:rounded-sm" },
};
