// Each adapter preserves the consumer's actual public API.
const base = {
  schemaVersion: "1.0.0",
  id: "button",
  exportName: "Button",
  designOnly: ["Hover", "Focus"],
  requiredCapabilities: ["enum-map"],
};
export const existing = {
  ...base,
  sourceVersion: "0.0.0",
  importPath: "@acme/ui/button",
  props: { type: ["button", "reset", "submit"] },
  tokens: [],
  mappings: {},
  reviewChoices: [
    {
      property: "Variant",
      value: "Primary",
      reason: "This Button only exposes native type. Ask the maintainer how to express emphasis. Never infer submit.",
    },
  ],
  guidance:
    "Use a visible action label. This package exposes native behavior only. Ask before adding visual variants.",
};
export const custom = {
  ...base,
  sourceVersion: "2.1.0",
  importPath: "@example/controls",
  props: { appearance: ["brand", "quiet"] },
  tokens: ["--brand"],
  mappings: {
    Variant: {
      prop: "appearance",
      values: { Primary: "brand", Secondary: "quiet" },
    },
  },
  guidance: "Reserve brand for the main action.",
};

// A local, independently versioned component. The named export in its module
// is the style recipe. The component itself is the default export.
export const defaultButton = {
  ...base,
  schemaVersion: "1.1.0",
  requiredCapabilities: ["enum-map", "default-import"],
  sourceVersion: "0.4.0",
  importPath: "@/ui/action",
  importKind: "default",
  props: { variant: ["default", "outline"], size: ["default", "sm"] },
  textBindings: { Label: "children" },
  tokens: [],
  mappings: {
    Variant: { prop: "variant", values: { Primary: "default", Outline: "outline" } },
    Size: { prop: "size", values: { Medium: "default", Small: "sm" } },
  },
  reviewChoices: [
    { property: "Variant", value: "Success", reason: "Ask the maintainer how to express success." },
  ],
  guidance: "Use the default variant for the main action. Choose form behavior separately.",
};

// Keep the original comparison names and reference URLs stable.
export { default as dialog } from "../contracts/components/dialog.json" with { type: "json" };
export { default as starter } from "../contracts/components/button.json" with { type: "json" };
export { default as checkbox } from "../contracts/components/checkbox.json" with { type: "json" };
export { default as textField } from "../contracts/components/text-field.json" with { type: "json" };
export { default as select } from "../contracts/components/select.json" with { type: "json" };
export { default as combobox } from "../contracts/components/combobox.json" with { type: "json" };
