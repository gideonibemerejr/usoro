import React from "react";
import { Select } from "@gideonjr/ui/select";
export default { title: "Components/Select", component: Select };
const items = [
  { id: "all", label: "All statuses" },
  { id: "locked", label: "Locked", isDisabled: true },
  { id: "flagged", label: "Flagged" },
  { id: "cleared", label: "Cleared" },
];
const args = {
  label: "Status",
  items,
  defaultValue: "all",
  className: "gj:w-full",
};
export const Status = { args };
export const Disabled = { args: { ...args, isDisabled: true } };
export const Empty = {
  args: { ...args, defaultValue: null, items: [], placeholder: "No statuses" },
};
