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
export const starter = {
  ...base,
  sourceVersion: "0.0.5",
  importPath: "@gideonjr/ui/button",
  props: {
    variant: ["primary", "secondary"],
    size: ["sm", "md"],
    type: ["button", "reset", "submit"],
  },
  tokens: ["--gj-color-action", "--gj-color-on-action", "--gj-color-surface"],
  mappings: {
    Variant: {
      prop: "variant",
      values: { Primary: "primary", Secondary: "secondary" },
    },
    Size: { prop: "size", values: { Small: "sm", Medium: "md" } },
  },
  guidance:
    'Use a verb as the label. Reserve primary for the main action. Set type="submit" only for form submission. Defaults are primary, md and button.',
};
export const checkbox = {
  ...base,
  booleanProps: ["isSelected", "isDisabled"],
  id: "checkbox",
  exportName: "Checkbox",
  sourceVersion: "0.0.5",
  importPath: "@gideonjr/ui/checkbox",
  props: { isSelected: ["true", "false"], isDisabled: ["true", "false"] },
  tokens: ["--gj-color-action", "--gj-color-outline"],
  mappings: {
    Selected: { prop: "isSelected", values: { True: "true", False: "false" } },
    Disabled: { prop: "isDisabled", values: { True: "true", False: "false" } },
  },
  guidance:
    "Pass a visible string as children. Use boolean props. Pair isSelected with onChange for controlled state.",
};
export const textField = {
  ...base,
  booleanProps: ["isDisabled"],
  id: "text-field",
  exportName: "TextField",
  sourceVersion: "0.0.5",
  importPath: "@gideonjr/ui/text-field",
  props: { isDisabled: ["true", "false"] },
  tokens: ["--gj-color-error", "--gj-color-outline"],
  mappings: {
    State: {
      prop: "isDisabled",
      values: { Default: "false", Disabled: "true" },
    },
  },
  guidance:
    "Supply label. Invalid needs an explicit error string from validation. Ask for the message if missing. Keep the current value.",
};
