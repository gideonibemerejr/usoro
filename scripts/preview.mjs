import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { render } from "./serve-docs.mjs";
import { withGuidance } from "./guidance.mjs";
const records = JSON.parse(readFileSync("contracts/contracts.json", "utf8"));
const baseline = { readPublished: () => ({ status: "missing" }) };
const entries = await Promise.all(
  Object.entries(records).map(async ([id, c]) => [
    id,
    await withGuidance(c, baseline),
  ]),
);
const published = Object.fromEntries(entries);
mkdirSync("artifacts/docs", { recursive: true });
writeFileSync("artifacts/docs/index.html", render("Usoro", published, true));
writeFileSync("artifacts/docs/agent.json", JSON.stringify(published, null, 2));
