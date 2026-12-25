import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { reference, schema } from "./component.ts";

export function buildIndex(root) {
  const dir = join(root, "components");
  const names = readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort();
  if (!names.length) throw new Error("No component contracts found in " + dir);
  const records = names.map((name) => {
    try {
      const input = JSON.parse(readFileSync(join(dir, name), "utf8"));
      const { agent } = reference(input);
      if (
        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(agent.id) ||
        name !== agent.id + ".json"
      ) {
        throw new Error("Expected a kebab-case id matching the filename");
      }
      return agent;
    } catch (error) {
      throw new Error(name + " — " + error.message, { cause: error });
    }
  });
  return {
    "component.schema.json": schema,
    "manifest.json": {
      version: 1,
      schema: "./component.schema.json",
      components: records.map(
        ({
          id,
          sourceVersion,
          schemaVersion,
          exportName,
          importPath,
          importKind,
          requiredCapabilities,
        }) => ({
          id,
          sourceVersion,
          schemaVersion,
          exportName,
          importPath,
          ...(importKind && { importKind, requiredCapabilities }),
          path: "./components/" + id + ".json",
        }),
      ),
    },
    "contracts.json": Object.fromEntries(
      records.map((record) => [record.id, record]),
    ),
  };
}

if (import.meta.main) {
  const root = process.argv[2] ?? "contracts";
  const outputs = buildIndex(root);
  for (const [name, data] of Object.entries(outputs)) {
    writeFileSync(join(root, name), JSON.stringify(data, null, 2) + "\n");
  }
}
