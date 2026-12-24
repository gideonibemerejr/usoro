import { defineConfig } from "tsdown";
export default defineConfig({
  entry: ["src/component.ts"],
  format: ["esm"],
  dts: true,
  fixedExtension: true,
});
