import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  existsSync,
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
  if (!/^\/(button|core|checkbox|text-field)\.json$/.test(req.url)) {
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
  await add("@usoro/button");
  assert.ok(!existsSync(join(cwd, ui + "checkbox")));
  assert.ok(!existsSync(join(cwd, ui + "text-field")));
  write(
    "example.tsx",
    'import { Button } from "./components/ui/usoro/button/button";\n<Button variant="primary" size="sm">Save</Button>;',
  );
  assert.ok((await check()).includes("gj\\:bg-action"));
  await add("@usoro/checkbox", "@usoro/text-field");
  for (const name of ["checkbox", "text-field"]) {
    assert.ok(existsSync(join(cwd, ui + name + "/" + name + ".tsx")));
  }
  assert.ok((await check()).includes("gj\\:text-error"));
} finally {
  server.close();
  rmSync(cwd, { recursive: true, force: true });
}
