#!/usr/bin/env node
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { populate } from "./handoff.mjs";

const layers = ["ui", "contracts", "figma", "docs"];
const usage =
  "node scripts/create-usoro.mjs NAME [--layers ui,contracts,figma,docs]";
const read = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8");
const json = (value) => JSON.stringify(value, null, 2) + "\n";

export function scaffold(
  name,
  selected = layers,
  cwd = process.cwd(),
  source = read,
) {
  if (
    typeof name !== "string" ||
    !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) ||
    name.length > 100
  )
    throw new Error(
      "Use a lowercase name with optional digits and hyphens. " + usage,
    );
  if (
    !selected.length ||
    selected.some((x) => !layers.includes(x)) ||
    new Set(selected).size !== selected.length
  )
    throw new Error("Choose unique layers. " + usage);
  const target = resolve(cwd, name);
  const check = () => {
    if (lstatSync(target, { throwIfNoEntry: false }))
      throw new Error(
        target + " already exists. Choose a new name. No files changed.",
      );
  };
  check();
  const stage = mkdtempSync(join(cwd, "." + name + "-"));
  try {
    const write = (path, data) => {
      const out = join(stage, path);
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, data, { flag: "wx" });
    };
    const copy = (...paths) =>
      paths.forEach((path) => write(path, source(path)));
    const root = JSON.parse(source("package.json"));
    const pkg = {
      name,
      private: true,
      type: "module",
      engines: root.engines,
      scripts: {},
      devDependencies: {},
    };
    const dev = (...names) =>
      names.forEach((key) => {
        if (!root.devDependencies[key])
          throw new Error("Missing dependency " + key);
        pkg.devDependencies[key] = root.devDependencies[key];
      });
    const has = (layer) => selected.includes(layer);
    const figmaIds = ["button", "checkbox", "text-field"];
    const ids = [...figmaIds, "dialog", "select", "combobox"];
    const guide = [
      "# " + name,
      "Layers: " + selected.join(", "),
      "Use Node 24. Run commands from this directory.",
    ];
    write(
      ".gitignore",
      "node_modules/\n.usoro/\ndist/\nstorybook-static/\ncode-connect.json\n.env*\n",
    );
    if (has("ui")) {
      copy(
        "packages/ui/package.json",
        "packages/ui/tsconfig.json",
        "packages/ui/tsdown.config.ts",
        "packages/ui/src/theme.css",
        "packages/ui/src/button/button.variants.ts",
        "packages/ui/src/lib/classes.ts",
        "packages/ui/src/lib/options.tsx",
        ".storybook/main.ts",
        ".storybook/preview.ts",
        ".storybook/usoro.css",
        "stories/Profile.tsx",
        "stories/profile.stories.tsx",
      );
      for (const id of ids)
        copy(
          "packages/ui/src/" + id + "/" + id + ".tsx",
          "stories/" + id + ".stories.tsx",
        );
      const config = JSON.parse(source("tsconfig.json"));
      if (!has("figma")) config.compilerOptions.types = ["react"];
      write("tsconfig.json", json(config));
      pkg.workspaces = ["packages/ui"];
      dev(
        "react",
        "react-dom",
        "@types/react",
        "@types/react-dom",
        "storybook",
        "@storybook/react-vite",
        "vite",
        "tsdown",
        "tailwindcss",
        "@tailwindcss/cli",
        "typescript",
      );
      Object.assign(pkg.scripts, {
        build: "npm run build --workspace packages/ui",
        check:
          "npm run build && npm run check --workspace packages/ui && tsc --noEmit",
        storybook: "npm run build && storybook dev -p 6006",
        "build:storybook": "npm run build && storybook build",
      });
      guide.push(
        "Run npm run check and npm run storybook. Edit packages/ui/src/theme.css for defaults and .storybook/usoro.css for preview overrides.",
      );
    }
    if (has("contracts")) {
      copy(
        "packages/contracts/src/component.ts",
        "packages/contracts/src/generate.mjs",
        "contracts/component.schema.json",
        "contracts/manifest.json",
        "contracts/contracts.json",
      );
      for (const id of ids) copy("contracts/components/" + id + ".json");
      write("docs/button.example.json", source("docs/generated/custom.json"));
      write(
        "docs/contracts.md",
        source("docs/contracts.md").replace(
          "node lib/usoro/generate.mjs",
          "npm run contracts",
        ),
      );
      pkg.dependencies = JSON.parse(
        source("packages/contracts/package.json"),
      ).dependencies;
      pkg.scripts.contracts = "node packages/contracts/src/generate.mjs";
      guide.push(
        "Edit contracts/components records to match your own imports and versions. Run npm run contracts to validate and regenerate. The starter records reference @gideonjr/ui.",
      );
    }
    if (has("figma")) {
      copy("figma/START.md", "figma/handoff.html", "figma/manifest.json", "figma/code.js");
      if (has("contracts")) {
        copy("scripts/handoff.mjs");
        pkg.scripts.contracts += " && node scripts/handoff.mjs";
      }
      guide.splice(2, 0, "Start with [the free Figma guide](figma/START.md). Open figma/handoff.html directly. No install needed for manual handoff.");
      const figma = JSON.parse(source("figma.config.json"));
      figma.codeConnect.parser = "react";
      write("figma.config.json", json(figma));
      for (const id of figmaIds) copy("figma/" + id + ".figma.ts");
      dev("@figma/code-connect");
      pkg.scripts["figma:parse"] = root.scripts["figma:parse"];
      guide.push(
        "Duplicate the [Figma starter](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95). Replace every original set URL and adapt imports in figma/*.figma.ts. Run npm run figma:parse locally. Never publish against the originals. Parsing cannot verify Dev Mode.",
      );
    }
    if (has("docs") || (has("contracts") && has("figma"))) copy("scripts/choices.mjs");
    if (has("docs")) {
      copy(
        "scripts/serve-docs.mjs",
        "scripts/guidance.mjs",
        "scripts/editor-api.mjs",
        "scripts/editor.html",
        "scripts/editor.mjs",
        "docs/editorial.md",
      );
      if (has("contracts")) {
        copy("scripts/adopt.mjs");
        if (!has("figma")) {
          copy("scripts/handoff.mjs");
          write("scripts/local-handoff.html", populate(source("figma/handoff.html"), {}));
        }
        pkg.scripts.adopt = "node scripts/adopt.mjs";
        guide.push("For an existing system run npm run adopt -- docs/button.example.json preview. Open preview/index.html or preview/handoff.html. Replace the example with a reviewed record and choose a fresh output directory.");
      }
      if (!has("contracts")) copy("contracts/contracts.json");
      pkg.scripts.docs = "node scripts/serve-docs.mjs";
      pkg.scripts["docs:edit"] = "node scripts/serve-docs.mjs --edit";
      guide.push("For local writing, run npm run docs:edit and open the private terminal link. [Preview, publish and restore guidance](docs/editorial.md).");
      guide.push(
        "Run npm run docs for a local reference at http://127.0.0.1:4173. " +
          (has("contracts")
            ? "Regenerate contracts and refresh after edits."
            : "The docs use a standalone contracts/contracts.json snapshot."),
      );
    }
    if (Object.keys(pkg.devDependencies).length || pkg.dependencies)
      guide.splice(has("figma") ? 4 : 3, 0, "Run npm install only for the package scripts you need.");
    write("package.json", json(pkg));
    write("README.md", guide.join("\n\n") + "\n");
    write(
      "usoro.json",
      json({
        name,
        layers: selected,
        components: selected.length === 1 && has("figma") ? figmaIds : ids,
        figmaBindings: has("figma") ? figmaIds : [],
        uiSourceVersion: JSON.parse(source("packages/ui/package.json")).version,
      }),
    );
    check();
    renameSync(stage, target);
    return target;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: { layers: { type: "string" }, help: { type: "boolean" } },
    });
    if (values.help) console.log(usage);
    else {
      if (positionals.length !== 1) throw new Error(usage);
      const target = scaffold(positionals[0], values.layers?.split(","));
      console.log("Created " + target + ". See README.md for setup.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
