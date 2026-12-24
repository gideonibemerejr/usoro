import { defineConfig } from "tsdown";
export default defineConfig({
  entry: {
    button: "src/button/button.tsx",
    checkbox: "src/checkbox/checkbox.tsx",
    "text-field": "src/text-field/text-field.tsx",
  },
  format: ["esm"],
  dts: true,
  fixedExtension: true,
});
