import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const { dependencies } = JSON.parse(read("packages/ui/package.json"));
const items = [];

function item(name, type, packages, paths) {
  const entry = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type,
    dependencies: packages.map((pkg) => pkg + "@" + dependencies[pkg]),
    registryDependencies: name === "core" ? [] : ["@usoro/core"],
    files: paths.map((path) => ({
      path: "packages/ui/src/" + path,
      target: "@ui/usoro/" + path,
      type: path.endsWith(".css") ? "registry:file" : type,
    })),
  };
  items.push(entry);
  return entry;
}

item(
  "core",
  "registry:lib",
  ["clsx", "tailwind-merge"],
  ["lib/classes.ts", "theme.css"],
);
item(
  "options",
  "registry:lib",
  ["react-aria-components", "class-variance-authority"],
  ["lib/options.tsx"],
);
for (const name of ["select", "combobox"]) {
  const entry = item(name, "registry:ui", [], [name + "/" + name + ".tsx"]);
  entry.registryDependencies = ["@usoro/options"];
}
for (const name of ["button", "checkbox", "text-field", "dialog"]) {
  const packages = ["react-aria-components"];
  const paths = [name + "/" + name + ".tsx"];
  if (name === "button") {
    packages.push("class-variance-authority");
    paths.push("button/button.variants.ts");
  }
  if (name === "dialog") packages.push("class-variance-authority");
  item(name, "registry:ui", packages, paths);
}

const contracts = JSON.parse(read("packages/contracts/package.json"));
items.push({
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "contracts",
  type: "registry:lib",
  dependencies: ["zod@" + contracts.dependencies.zod],
  registryDependencies: [],
  files: [
    {
      path: "packages/contracts/src/component.ts",
      target: "@lib/usoro/component.ts",
      type: "registry:lib",
    },
    {
      path: "docs/generated/custom.json",
      target: "@lib/usoro/button.example.json",
      type: "registry:file",
    },
    {
      path: "packages/contracts/src/generate.mjs",
      target: "@lib/usoro/generate.mjs",
      type: "registry:file",
    },
    {
      path: "docs/contracts.md",
      target: "@lib/usoro/contracts.md",
      type: "registry:file",
    },
  ],
});

export function registry() {
  const files = new Map();
  files.set("registry.json", {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "usoro",
    homepage: "https://github.com/gideonibemerejr/usoro",
    items,
  });
  for (const entry of items) {
    files.set("r/" + entry.name + ".json", {
      ...entry,
      files: entry.files.map((file) => ({ ...file, content: read(file.path) })),
    });
  }
  return files;
}

if (import.meta.main) {
  mkdirSync(new URL("r/", root), { recursive: true });
  for (const [path, data] of registry()) {
    writeFileSync(new URL(path, root), JSON.stringify(data, null, 2) + "\n");
  }
}
