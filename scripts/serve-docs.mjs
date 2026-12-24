import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export function render(name, records) {
  const components = Object.values(records);
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(name)} · Components</title>
<style>
body{margin:auto;max-width:52rem;padding:clamp(1rem,5vw,4rem);font:1.05rem/1.6 system-ui;color:#15182b;background:#fafafc;overflow-wrap:anywhere}
h1,h2{line-height:1.1;letter-spacing:-.04em}h1{font-size:clamp(2rem,7vw,4rem);margin:.3em 0}h2{font-size:2rem}
a,small{color:#4932aa}nav{display:flex;gap:1rem;flex-wrap:wrap}section{border-top:1px solid #cacbd4;padding:1rem 0;margin-top:2rem}
code{font-size:.92em;background:#eeecfb;padding:.2em .4em}dt{font-weight:600}dd{margin:0 0 .7em}
</style><main><small>COMPONENT REFERENCE</small><h1>${escape(name)}</h1>
<nav>${components.map((c) => `<a href="#${escape(c.id)}">${escape(c.exportName)}</a>`).join("")}</nav>
${components
  .map(
    (
      c,
    ) => `<section id="${escape(c.id)}"><small>v${escape(c.sourceVersion)}</small>
<h2>${escape(c.exportName)}</h2><code>import { ${escape(c.exportName)} } from "${escape(c.importPath)}"</code>
<p>${escape(c.guidance)}</p><dl>
${Object.entries(c.props)
  .map(
    ([prop, values]) =>
      `<dt>${escape(prop)}</dt><dd>${escape(values.join(" · "))}</dd>`,
  )
  .join("")}
<dt>Design only</dt><dd>${escape(c.designOnly.join(", ") || "None")}</dd>
<dt>Tokens</dt><dd>${escape(c.tokens.join(", ") || "None")}</dd></dl></section>`,
  )
  .join("")}</main></html>`;
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4173);
  const read = (path) =>
    JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
  const server = createServer((req, res) => {
    if (req.url !== "/") return res.writeHead(404).end();
    try {
      const html = render(
        read("package.json").name,
        read("contracts/contracts.json"),
      );
      res
        .writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        })
        .end(html);
    } catch (error) {
      console.error(error.message);
      res.writeHead(500).end("Check contracts/contracts.json and refresh.");
    }
  });
  server.listen(port, "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + server.address().port),
  );
}
