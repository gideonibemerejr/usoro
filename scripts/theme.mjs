import { existsSync, readFileSync, writeFileSync } from "node:fs";

const ui = new URL("../packages/ui/src/theme.css", import.meta.url);
const local = new URL("./theme.css", import.meta.url);
const plugin = new URL("../figma/code.js", import.meta.url);
const bundle = new URL("../contracts/contracts.json", import.meta.url);
const names = [
  "action",
  "on-action",
  "ink",
  "surface",
  "outline",
  "muted",
  "error",
];

export function palette(
  css = readFileSync(existsSync(ui) ? ui : local, "utf8"),
) {
  const entries = [
    ...css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .matchAll(/--color-([a-z-]+)\s*:\s*(#[0-9a-f]{6})\s*;/gi),
  ];
  return Object.fromEntries(
    names.map((name) => {
      const values = entries.filter((m) => m[1] === name);
      if (values.length !== 1)
        throw new Error("Define one six-digit hex value for --color-" + name);
      return [name, values[0][2]];
    }),
  );
}

export function themeCSS() {
  return (
    ":root{" +
    Object.entries(palette())
      .map(([key, hex]) => "--usoro-color-" + key + ":" + hex + ";")
      .join("") +
    "}"
  );
}

export function syncTheme() {
  const colors = palette();
  if (!existsSync(plugin)) return;
  let code = readFileSync(plugin, "utf8");
  const replace = (name, value) => {
    const pattern = new RegExp("^const " + name + " = .*;$", "m");
    if (!pattern.test(code))
      throw new Error("Missing generated constant " + name);
    code = code.replace(
      pattern,
      () => "const " + name + " = " + JSON.stringify(value) + ";",
    );
  };
  replace("palette", colors);
  if (existsSync(bundle)) {
    const records = JSON.parse(readFileSync(bundle, "utf8"));
    replace(
      "expectedSets",
      Object.values(records).map((c) => ({
        name: c.exportName,
        axes: Object.fromEntries(
          Object.entries(c.mappings).map(([k, m]) => [
            k,
            [
              ...Object.keys(m.values),
              ...(c.reviewChoices ?? [])
                .filter((r) => r.property === k)
                .map((r) => r.value),
            ],
          ]),
        ),
        text: Object.keys(c.textBindings ?? {}),
      })),
    );
  }
  writeFileSync(plugin, code);
}
if (import.meta.main) syncTheme();
