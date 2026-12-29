import { createHash, randomUUID } from "node:crypto";
import {
  linkSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

export const digest = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");

// Different libraries can both ship a "button" at the same version.
export const identity = ({
  id,
  sourceVersion,
  importPath,
  exportName,
  importKind,
}) => ({
  id,
  sourceVersion,
  importPath,
  exportName,
  // Preserve existing storage keys for named exports.
  ...(importKind !== undefined && importKind !== "named" && { importKind }),
});

export function fields({ purpose, examples, cautions, links }) {
  const text = (s) =>
    typeof s === "string" && s.trim().length > 0 && s.length <= 4000;
  const lines = (items) =>
    Array.isArray(items) && items.length <= 20 && items.every(text);
  if (!text(purpose) || !lines(examples) || !lines(cautions) || !lines(links))
    throw new TypeError("Add a purpose and up to 20 entries per list.");
  for (const link of links) {
    const url = URL.parse(link);
    if (url?.protocol !== "https:" || url.username || url.password)
      throw new TypeError("Use HTTPS links without credentials.");
  }
  return { purpose, examples, cautions, links };
}

function published(key, entry) {
  if (
    entry.status !== "published" ||
    digest(identity(entry)) !== digest(key) ||
    !Number.isSafeInteger(entry.revision) ||
    entry.revision < 1
  )
    throw new Error("Incompatible guidance.");
  return {
    ...key,
    status: "published",
    revision: entry.revision,
    ...fields(entry),
  };
}

// The only join used by public readers. Providers never receive the contract
// object and can supply only the fields explicitly projected here.
export async function withGuidance(record, provider) {
  const key = identity(record);
  try {
    const result = await provider.readPublished({ ...key });
    if (result.status === "missing")
      return { ...record, editorial: { status: "missing" } };
    const entry = published(key, result);
    const { purpose, ...lists } = fields(entry);
    return {
      ...record,
      guidance: purpose,
      editorial: {
        status: entry.status,
        revision: entry.revision,
        ...lists,
      },
    };
  } catch {
    return { ...record, editorial: { status: "unavailable" } };
  }
}

export class Conflict extends Error {}

export function localProvider(root) {
  const directory = (key) => join(root, digest(key));
  function revisions(key) {
    try {
      return readdirSync(directory(key))
        .filter((file) => /^[1-9]\d*\.json$/.test(file))
        .map((file) => Number.parseInt(file, 10))
        .sort((a, b) => b - a);
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  }
  function read(key, revision) {
    const path = join(directory(key), revision + ".json");
    const entry = published(key, JSON.parse(readFileSync(path, "utf8")));
    if (entry.revision !== revision) throw new Error("Invalid revision.");
    return entry;
  }
  return {
    readPublished(key) {
      const [latest] = revisions(key);
      return latest ? read(key, latest) : { status: "missing" };
    },
    history(key) {
      return revisions(key).map((n) => read(key, n));
    },
    publish(key, content, expected) {
      const [latest = 0] = revisions(key);
      if (latest !== expected) throw new Conflict();
      if (latest) read(key, latest);
      const entry = published(key, {
        ...key,
        status: "published",
        revision: latest + 1,
        ...fields(content),
      });
      const dir = directory(key);
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      const stage = join(dir, randomUUID() + ".tmp");
      writeFileSync(stage, JSON.stringify(entry) + "\n", {
        flag: "wx",
        mode: 0o600,
      });
      try {
        // A complete file becomes visible at once. A competing writer
        // cannot replace a revision that already exists.
        linkSync(stage, join(dir, entry.revision + ".json"));
      } catch (error) {
        if (error.code === "EEXIST") throw new Conflict();
        throw error;
      } finally {
        unlinkSync(stage);
      }
      return entry;
    },
  };
}
