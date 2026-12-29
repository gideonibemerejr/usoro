import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  mkdtempSync,
  rmSync,
  existsSync,
  cpSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { scaffold } from "./create-usoro.mjs";

const output = resolve("artifacts/packages");
const tmp = mkdtempSync(join(tmpdir(), "usoro-pack-"));
const inventory = [];
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const versions = read("release.json");
const licensed = existsSync("LICENSE") && versions.license !== "UNLICENSED";
const json = (path, item) =>
  writeFileSync(path, JSON.stringify(item, null, 2) + "\n");
function pack(dir, pkg, readme) {
  copyFileSync(readme, join(dir, "README.md"));
  if (licensed) copyFileSync("LICENSE", join(dir, "LICENSE"));
  const manifest = {
    ...pkg,
    private: !licensed,
    license: licensed ? versions.license : "UNLICENSED",
    repository: {
      type: "git",
      url: "git+https://github.com/gideonibemerejr/usoro.git",
    },
    homepage: "https://github.com/gideonibemerejr/usoro#readme",
    author: "Gideon Ibemere, Jr (https://gideonjr.dev)",
    publishConfig: { access: "public", tag: versions.tag },
  };
  delete manifest.scripts;
  json(join(dir, "package.json"), manifest);
  const [result] = JSON.parse(
    execFileSync(
      "npm",
      ["pack", "--ignore-scripts", "--json", "--pack-destination", output],
      { cwd: dir, encoding: "utf8" },
    ),
  );
  if (
    result.files.some((f) =>
      /(^|\/)(\.env.*|node_modules|\.usoro|apps|\.git)(\/|$)/.test(f.path),
    )
  )
    throw new Error("Unexpected package contents");
  const { name, version, filename, integrity } = result;
  inventory.push({ name, version, filename, integrity, licensed });
}
try {
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output, { recursive: true });
  for (const part of ["ui", "contracts"]) {
    const dest = join(tmp, part);
    mkdirSync(dest);
    cpSync("packages/" + part + "/dist", join(dest, "dist"), {
      recursive: true,
    });
    const pkg = read("packages/" + part + "/package.json");
    for (const value of Object.values(pkg.exports)) {
      for (const path of typeof value === "string"
        ? [value]
        : Object.values(value))
        if (!existsSync(join(dest, path)))
          throw new Error("Build " + path + " before packaging");
    }
    pack(dest, pkg, "packages/" + part + "/README.md");
  }
  const dir = join(tmp, "cli");
  mkdirSync(join(dir, "scripts"), { recursive: true });
  const input = {};
  const load = (path) => {
    const content = readFileSync(path, "utf8");
    input[path] = content;
    return content;
  };
  scaffold("full", undefined, tmp, load);
  scaffold("small", ["contracts", "docs"], tmp, load);
  json(join(dir, "templates.json"), input);
  for (const file of ["handoff.mjs", "choices.mjs"])
    copyFileSync("scripts/" + file, join(dir, "scripts", file));
  const generator = readFileSync("scripts/create-usoro.mjs", "utf8");
  writeFileSync(join(dir, "scripts/create-usoro.mjs"), generator, {
    mode: 0o755,
  });
  pack(
    dir,
    {
      name: versions.generatorName,
      version: versions.generatorVersion,
      description: "Create a Usoro design system workspace, or adopt one part.",
      type: "module",
      bin: { "create-usoro": "scripts/create-usoro.mjs" },
      engines: { node: ">=24" },
    },
    "scripts/create-usoro.README.md",
  );
  json(join(output, "inventory.json"), inventory);
  console.log(inventory.map((p) => p.filename).join("\n"));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
