import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const cwd = mkdtempSync(join(tmpdir(), "usoro-"));
const write = (file, data) => writeFileSync(join(cwd, file), data);
const ui = "components/ui/usoro/";
const run = async (cmd, ...args) => {
  const result = await promisify(execFile)(cmd, args, { cwd });
  console.log(result.stdout, result.stderr);
};
const bin = (name) => join(cwd, "node_modules/.bin", name);
const server = createServer((req, res) => {
  if (
    !/^\/(contracts|select|combobox|options|button|core|dialog|checkbox|text-field)\.json$/.test(
      req.url,
    )
  ) {
    return res.writeHead(404).end();
  }
  res.setHeader("Content-Type", "application/json");
  res.end(readFileSync(new URL("../r" + req.url, import.meta.url)));
});

try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  write("package.json", JSON.stringify({ name: "consumer", private: true }));
  write(
    "components.json",
    JSON.stringify({
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: true,
      tsx: true,
      tailwind: {
        config: "",
        css: "app.css",
        baseColor: "neutral",
        cssVariables: true,
      },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
      registries: { "@usoro": `http://127.0.0.1:${port}/{name}.json` },
    }),
  );
  write(
    "tsconfig.json",
    JSON.stringify({
      compilerOptions: {
        paths: { "@/*": ["./*"] },
        strict: true,
        jsx: "react-jsx",
        module: "esnext",
        moduleResolution: "bundler",
        target: "es2022",
        skipLibCheck: true,
      },
    }),
  );
  write("app.css", '@import "tailwindcss";');
  await run(
    "npm",
    "install",
    "--no-audit",
    "--no-fund",
    "shadcn@4.24.1",
    "react@19",
    "react-dom@19",
    "class-variance-authority@0.7.1",
    "@types/react@19",
    "@types/react-dom@19",
    "tailwindcss@4",
    "@tailwindcss/cli@4",
    "typescript@5.9.3",
  );
  const add = (...items) => run(bin("shadcn"), "add", "-y", ...items);
  const check = async () => {
    await run(bin("tsc"), "--noEmit");
    await run(bin("tailwindcss"), "-i", ui + "theme.css", "-o", "out.css");
    return readFileSync(join(cwd, "out.css"), "utf8");
  };
  const existing =
    'export function Button(props: { appearance: "brand" | "quiet" }) { return props.appearance; }';
  write("Button.ts", existing);
  // The app already owns this module. Only its recipe is a named export.
  const action = `
    import { cva, type VariantProps } from "class-variance-authority";
    import type { ReactNode } from "react";
    export const recipe = cva("action", {
      variants: {
        variant: { default: "solid", outline: "border" },
        size: { default: "normal", sm: "small" },
      },
    });
    type Props = VariantProps<typeof recipe> & { children: ReactNode };
    export default function Action({children, ...props}: Props) {
      return <button type="button" className={recipe(props)}>{children}</button>;
    }
  `;
  mkdirSync(join(cwd, "ui"));
  write("ui/action.tsx", action);
  write(
    "action.json",
    readFileSync("docs/generated/defaultButton.json", "utf8"),
  );
  const manifest = () =>
    JSON.parse(readFileSync(join(cwd, "package.json"), "utf8")).dependencies;
  const before = manifest();
  await add("@usoro/contracts");
  const added = Object.keys(manifest()).filter((pkg) => !(pkg in before));
  assert.deepEqual(added, ["zod"]);
  assert.equal(readFileSync(join(cwd, "Button.ts"), "utf8"), existing);
  assert.equal(readFileSync(join(cwd, "ui/action.tsx"), "utf8"), action);
  assert.ok(!existsSync(join(cwd, ui)));
  assert.ok(existsSync(join(cwd, "lib/usoro/contracts.md")));
  write(
    "contract-test.mjs",
    `
    import assert from "node:assert/strict";
    import { reference, resolve } from "./lib/usoro/component.ts";
    import sample from "./lib/usoro/button.example.json" with {type:"json"};
    import { Button } from "./Button.ts";
    import { writeFileSync } from "node:fs";
    import action from "./action.json" with {type:"json"};
    const record = {...sample, importPath: "./Button"};
    const result = resolve(record, "Variant", "Primary");
    assert.equal(result.status, "mapped");
    assert.equal(Button({[result.prop]: result.value}), "brand");
    assert.equal(resolve(record, "Focus", "Visible").status, "design-only");
    assert.equal(resolve(record, "Variant", "Danger").status, "review");
    assert.ok(reference(record).markdown.includes('appearance="brand"'));
    assert.throws(() => reference({...record, props: {appearance: ["quiet"]}}));
    const {importStatement, agent} = reference(action);
    assert.equal(resolve(agent, "Variant", "Success").status, "review");
    const cases = [];
    for (const variant of ["Primary", "Outline"]) {
      for (const size of ["Medium", "Small"]) {
        const props = [["Variant", variant], ["Size", size]].map(([key, value]) => {
          const mapped = resolve(agent, key, value);
          assert.equal(mapped.status, "mapped");
          return mapped.prop + "=" + JSON.stringify(mapped.value);
        });
        cases.push("<Button " + props.join(" ") + ">Save</Button>;");
      }
    }
    writeFileSync("action-check.tsx", [importStatement + ";", ...cases].join("\\n"));
  `,
  );
  await run(process.execPath, "contract-test.mjs");
  mkdirSync(join(cwd, "contracts/components"), { recursive: true });
  const sample = JSON.parse(
    readFileSync(join(cwd, "lib/usoro/button.example.json"), "utf8"),
  );
  write(
    "contracts/components/button.json",
    JSON.stringify({ ...sample, importPath: "./Button" }),
  );
  await run(process.execPath, "lib/usoro/generate.mjs");
  const bundle = JSON.parse(
    readFileSync(join(cwd, "contracts/contracts.json"), "utf8"),
  );
  assert.equal(bundle.button.importPath, "./Button");
  await run(bin("tsc"), "--noEmit");
  await add("@usoro/combobox");
  assert.ok(!existsSync(join(cwd, ui + "select")));
  assert.ok(existsSync(join(cwd, ui + "lib/options.tsx")));
  await check();
  await add("@usoro/select");
  await add("@usoro/button");
  assert.ok(!existsSync(join(cwd, ui + "checkbox")));
  assert.ok(!existsSync(join(cwd, ui + "text-field")));
  write(
    "example.tsx",
    'import { Button } from "./components/ui/usoro/button/button";\n<Button variant="primary" size="sm">Save</Button>;',
  );
  assert.ok((await check()).includes("usoro\\:bg-action"));
  await add("@usoro/checkbox", "@usoro/text-field", "@usoro/dialog");
  for (const name of [
    "checkbox",
    "text-field",
    "dialog",
    "select",
    "combobox",
  ]) {
    assert.ok(existsSync(join(cwd, ui + name + "/" + name + ".tsx")));
  }
  const css = await check();
  assert.ok(css.includes("usoro\\:text-error"));
  assert.ok(css.includes("usoro\\:max-w-lg"));
} finally {
  server.close();
  rmSync(cwd, { recursive: true, force: true });
}
