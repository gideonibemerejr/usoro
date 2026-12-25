import { readFileSync, writeFileSync } from "node:fs";
import { choicesFor, importFor } from "./choices.mjs";

const page = new URL("../figma/handoff.html", import.meta.url);
const records = new URL("../contracts/contracts.json", import.meta.url);

export function populate(html, catalog) {
  const slot =
    /(<script id="records" type="application\/json">)[\s\S]*?(<\/script>)/;
  if (!slot.test(html)) throw new Error("Missing handoff data slot");
  const views = Object.values(catalog).map((c) => ({
    exportName: c.exportName,
    importStatement: importFor(c),
    importPath: c.importPath,
    sourceVersion: c.sourceVersion,
    guidance: c.guidance,
    figmaStatus: c.figmaStatus,
    choices: choicesFor(c),
  }));
  const data = JSON.stringify(views).replaceAll("<", "\\u003c");
  return html.replace(slot, (_, start, end) => start + data + end);
}

if (import.meta.main) {
  const data = JSON.parse(readFileSync(records, "utf8"));
  writeFileSync(page, populate(readFileSync(page, "utf8"), data));
}
