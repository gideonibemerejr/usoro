import { Button } from "@usoro/ui/button";
export default { title: "Components/Button", component: Button };
export const Primary = { args: { children: "Save changes" } };
export const Secondary = {
  args: { children: "Cancel", variant: "secondary", size: "sm" },
};
export const Disabled = {
  args: { children: "Save changes", isDisabled: true },
};
export const CustomClasses = {
  args: { children: "Save changes", className: "usoro:px-3 usoro:rounded-sm" },
};
