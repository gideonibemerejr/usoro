import { reference, resolve, schema } from "@gideonjr/contracts/component";
import * as catalog from "./catalog.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("docs/generated", { recursive: true });
function write(name, value) {
  writeFileSync(
    "docs/generated/" + name,
    typeof value === "string"
      ? value + "\n"
      : JSON.stringify(value, null, 2) + "\n",
  );
}
write("component.schema.json", schema);
for (const [key, input] of Object.entries(catalog)) {
  const { agent, markdown } = reference(input);
  write(key + ".json", agent);
  write(key + ".md", markdown);
  const prop = Object.keys(input.mappings)[0] ?? "Variant";
  console.log(
    key,
    resolve(
      input,
      prop,
      Object.keys(input.mappings[prop]?.values ?? {})[0] ?? "Primary",
    ),
  );
}
