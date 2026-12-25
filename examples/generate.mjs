import { reference, resolve, schema } from "@gideonjr/contracts/component";
import * as catalog from "./catalog.mjs";
import { populate } from "../scripts/handoff.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

const handoff = readFileSync("figma/handoff.html", "utf8").trimEnd();
const { custom, existing, starter } = catalog;
write(
  "button-comparison.html",
  populate(handoff, { custom, existing, starter })
    .replace("Usoro · Local handoff", "Usoro · Three Button APIs")
    .replace("From Figma to props", "One choice, three APIs")
    .replace(
      "Match a choice from your local component set. This offline guide uses the supplied contracts. It does not read or update your Figma file.",
      "Switch libraries to see how each handles Primary. Two examples use fictional APIs. The third uses Usoro’s Button.",
    )
    .replace("Component<select", "Library<select"),
);
