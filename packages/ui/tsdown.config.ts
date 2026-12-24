import { defineConfig } from "tsdown";
export default defineConfig({
  entry: {
    select: "src/select/select.tsx",
    combobox: "src/combobox/combobox.tsx",
    dialog: "src/dialog/dialog.tsx",
    button: "src/button/button.tsx",
    checkbox: "src/checkbox/checkbox.tsx",
    "text-field": "src/text-field/text-field.tsx",
  },
  format: ["esm"],
  dts: true,
  fixedExtension: true,
});
