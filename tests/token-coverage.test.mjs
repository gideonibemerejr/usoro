import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");
const theme = read("packages/ui/src/theme.css");
const names = [...theme.matchAll(/--color-([\w-]+)\s*:/g)].map((m) => m[1]);

for (const { id } of JSON.parse(read("contracts/manifest.json")).components) {
  test(id + " declares its static theme colors", () => {
    const { tokens } = JSON.parse(read("contracts/components/" + id + ".json"));
    const source =
      read("packages/ui/src/" + id + "/" + id + ".tsx") +
      (["select", "combobox"].includes(id)
        ? read("packages/ui/src/lib/options.tsx")
        : "") +
      (id === "button"
        ? read("packages/ui/src/button/button.variants.ts")
        : "");
    const colors = [
      ...source.matchAll(/usoro:(?:[\w-]+:)*(?:bg|text|outline|border)-([\w-]+)/g),
    ]
      .map((m) => m[1])
      .filter((name) => names.includes(name));
    assert.ok(colors.length, "No matching theme utilities found");
    assert.deepEqual(
      tokens.filter((t) => t.startsWith("--usoro-color-")).sort(),
      [...new Set(colors)].map((name) => "--usoro-color-" + name).sort(),
    );
  });
}
