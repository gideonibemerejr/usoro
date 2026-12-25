import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { reference } from "../packages/contracts/src/component.ts";
import { render } from "./serve-docs.mjs";
import { populate } from "./handoff.mjs";

export function adopt(input, directory) {
  const { agent, markdown } = reference(input);
  const local = new URL("./local-handoff.html", import.meta.url);
  const template = readFileSync(
    existsSync(local)
      ? local
      : new URL("../figma/handoff.html", import.meta.url),
    "utf8",
  );
  const records = { [agent.id]: agent };
  const files = {
    "index.html": render(agent.importPath, records),
    "handoff.html": populate(template, records),
    "reference.md": markdown + "\n",
    "agent.json": JSON.stringify(agent, null, 2) + "\n",
  };
  // Claim a fresh directory. No destination or filename comes from the contract.
  mkdirSync(directory);
  try {
    for (const [name, data] of Object.entries(files))
      writeFileSync(join(directory, name), data, { flag: "wx" });
  } catch (error) {
    rmSync(directory, { recursive: true, force: true });
    throw error;
  }
}

if (import.meta.main) {
  try {
    const [source, directory, ...rest] = process.argv.slice(2);
    if (!source || !directory || rest.length)
      throw new Error(
        "Usage: node scripts/adopt.mjs RECORD.json NEW_DIRECTORY",
      );
    adopt(JSON.parse(readFileSync(source, "utf8")), directory);
    console.log(
      "Open " +
        join(directory, "index.html") +
        " or " +
        join(directory, "handoff.html") +
        " locally.",
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
