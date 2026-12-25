import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
const originals = {
  Button: "button",
  Checkbox: "checkbox",
  TextField: "text-field",
};
const extras = { Dialog: "dialog", Select: "select", Combobox: "combobox" };

function validateFile(fileKey) {
  if (
    !/^[a-zA-Z0-9]{8,100}$/.test(fileKey ?? "") ||
    fileKey === "r0Fc00yjWn1SyW7GqEpjfT"
  )
    throw new Error("Use the file key from your own duplicate.");
}
export function bind(fileKey, report, dest = ".usoro/bindings") {
  validateFile(fileKey);
  if (!Array.isArray(report.missing) || report.missing.length)
    throw new Error("Resolve the component audit findings first.");
  const seen = new Set();
  const templates = Object.entries({ ...originals, ...extras }).map(
    ([name, id]) => {
      const node = report.nodes?.[name];
      if (typeof node !== "string" || !/^\d+:\d+$/.test(node) || seen.has(node))
        throw new Error("Missing or duplicate node for " + name);
      seen.add(node);
      const path =
        "figma/" +
        id +
        (Object.hasOwn(extras, name) ? ".template" : ".figma.ts");
      const source = readFileSync(path, "utf8");
      const url =
        "// url=https://www.figma.com/design/" +
        fileKey +
        "?node-id=" +
        node.replace(":", "-");
      return [
        id + ".figma.ts",
        url + "\n" + source.replace(/^\/\/ url=.*\n/, ""),
      ];
    },
  );
  writeBindings(dest, templates);
}

// Reference adapter for an existing design library and Usoro's installed Button.
// Teams supply the local design vocabulary, never executable code.
export function bindButton(fileKey, map, dest = ".usoro/bindings") {
  validateFile(fileKey);
  if (
    map.schemaVersion !== 1 ||
    map.component !== "Button" ||
    map.sourceVersion !== "0.0.7" ||
    typeof map.node !== "string" ||
    !/^\d+:\d+$/.test(map.node)
  )
    throw new Error("Review Button version and node first.");
  function distinct(...names) {
    if (
      names.some(
        (s) =>
          typeof s !== "string" ||
          s.length > 100 ||
          s !== s.trim() ||
          !s ||
          Array.from(s).some((c) => c.charCodeAt(0) < 32) ||
          s === "__proto__",
      ) ||
      new Set(names.map((s) => s.toLowerCase())).size !== names.length
    )
      throw new Error("Review ambiguous Figma names.");
  }
  const { variant, size, label } = map;
  distinct(variant?.property, size?.property, label);
  distinct(variant.primary, variant.secondary);
  distinct(size.md, size.sm);
  const json = JSON.stringify;
  const body = [
    "// url=https://www.figma.com/design/" +
      fileKey +
      "?node-id=" +
      map.node.replace(":", "-"),
    'import figma from "figma";',
    "const variant = figma.properties.enum(" +
      json(variant.property) +
      ", " +
      json({ [variant.primary]: "primary", [variant.secondary]: "secondary" }) +
      ");",
    "const size = figma.properties.enum(" +
      json(size.property) +
      ", " +
      json({ [size.md]: "md", [size.sm]: "sm" }) +
      ");",
    "const label = JSON.stringify(figma.properties.string(" +
      json(label) +
      "));",
    'export default {id:"Button",imports:[' +
      json('import { Button } from "@gideonjr/ui/button"') +
      "],",
    'example: figma.code`<Button variant="${variant}" size="${size}">{${label}}</Button>`};',
    "",
  ].join("\n");
  writeBindings(dest, [["button.figma.ts", body]]);
}
function writeBindings(dest, templates) {
  mkdirSync(join(dest, ".."), { recursive: true });
  mkdirSync(dest);
  try {
    for (const [name, data] of templates)
      writeFileSync(join(dest, name), data, { flag: "wx" });
    writeFileSync(
      join(dest, "figma.config.json"),
      JSON.stringify({
        codeConnect: {
          parser: "react",
          include: ["*.figma.ts"],
          label: "React",
          language: "typescript",
        },
      }),
    );
  } catch (error) {
    rmSync(dest, { recursive: true, force: true });
    throw error;
  }
}
if (import.meta.main) {
  const args = process.argv.slice(2);
  const existing = args[0] === "--existing-button";
  const [file, report] = existing ? args.slice(1) : args;
  const binder = existing ? bindButton : bind;
  binder(file, JSON.parse(readFileSync(report, "utf8")));
  console.log(
    "Review .usoro/bindings, including imports, state and items. Run npm run figma:check-copy.",
  );
}
