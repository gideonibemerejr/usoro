import { themeCSS } from "./theme.mjs";
import { configuredSanity } from "./sanity.mjs";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { editor } from "./editor-api.mjs";
import { localProvider, withGuidance } from "./guidance.mjs";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

import { choicesFor } from "./choices.mjs";

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function designChoices(record) {
  const rows = choicesFor(record);
  if (!rows.length)
    return "<p>No design choices are recorded. Ask the component maintainer.</p>";
  return `<h3>Design choices</h3>
    <table><thead><tr><th>In Figma</th><th>In code</th></tr></thead><tbody>
    ${rows
      .map(
        ({ property, value, status, detail }) => `<tr>
      <th scope="row">${escape(property)}${value === undefined ? "" : " = " + escape(value)}</th>
      <td>${status === "Mapped" ? "<code>" + escape(detail) + "</code>" : "<strong>" + escape(status) + "</strong> " + escape(detail)}</td>
    </tr>`,
      )
      .join("")}</tbody></table>
    <p class="note">For an unlisted choice, ask the maintainer before adding a prop.</p>`;
}

function guidanceView({ purpose, examples = [], cautions = [], links = [] }) {
  const list = (label, items, format = escape) =>
    items.length
      ? `<h3>${label}</h3><ul>${items.map((item) => `<li>${format(item)}</li>`).join("")}</ul>`
      : "";
  return (
    `<p style="white-space:pre-line">${escape(purpose)}</p>` +
    list("Examples", examples) +
    list("Cautions", cautions) +
    list(
      "Related links",
      links,
      (href) =>
        `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(href)}</a>`,
    )
  );
}

function approved(record, live) {
  const content = live && record.editorial;
  if (content?.status === "published") {
    return (
      `<small>Guidance · Revision ${escape(content.revision)}</small>` +
      guidanceView({ ...content, purpose: record.guidance })
    );
  }
  const notice =
    content?.status === "unavailable"
      ? "<strong>Editorial guidance unavailable. Showing the contract copy.</strong>"
      : "";
  return notice + guidanceView({ purpose: record.guidance });
}

function renderPreview(record, content) {
  return guidanceView(content) + designChoices(record);
}

export function render(name, records, live = false) {
  const components = Object.values(records);
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(name)} · Components</title>
<style>
${themeCSS()}
body{margin:auto;max-width:52rem;padding:clamp(1rem,5vw,4rem);font:1.05rem/1.6 system-ui;color:var(--usoro-color-ink);background:var(--usoro-color-surface);overflow-wrap:anywhere}
h1,h2{line-height:1.1;letter-spacing:-.04em}h1{font-size:clamp(2rem,7vw,4rem);margin:.3em 0}h2{font-size:2rem}
a,small{color:var(--usoro-color-action)}nav{display:flex;gap:1rem;flex-wrap:wrap}section{border-top:1px solid var(--usoro-color-outline);padding:1rem 0;margin-top:2rem}
code{font-size:.92em;background:color-mix(in srgb,var(--usoro-color-action) 9%,var(--usoro-color-surface));padding:.2em .4em}dt{font-weight:600}dd{margin:0 0 .7em}
table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:1rem}
th,td{text-align:left;vertical-align:top;padding:.8rem .3rem;border-bottom:1px solid var(--usoro-color-outline)}
th:first-child{width:39%}th[scope]{font-weight:500}thead{color:var(--usoro-color-muted)}
td strong{display:block;color:var(--usoro-color-action)}.note{color:var(--usoro-color-muted);font-size:.9rem}
</style><main><small>COMPONENT REFERENCE</small><h1>${escape(name)}</h1>
<nav>${components.map((c) => `<a href="#${escape(c.id)}">${escape(c.exportName)}</a>`).join("")}</nav>
${components
  .map(
    (
      c,
    ) => `<section id="${escape(c.id)}"><small>v${escape(c.sourceVersion)}</small>
<h2>${escape(c.exportName)}</h2><code>import { ${escape(c.exportName)} } from ${escape(JSON.stringify(c.importPath))}</code>
${approved(c, live)}
${c.figmaStatus === "proposed" ? "<p>Proposed Figma mapping</p>" : ""}
${designChoices(c)}
<h3>Listed prop values</h3><dl>
${Object.entries(c.props)
  .map(
    ([prop, values]) =>
      `<dt>${escape(prop)}</dt><dd>${escape(values.join(" · "))}</dd>`,
  )
  .join("")}

<dt>Tokens</dt><dd>${escape(c.tokens.join(", ") || "None")}</dd></dl></section>`,
  )
  .join("")}</main></html>`;
}

export function docsServer({ name, readRecords, provider, editorKey }) {
  const edit =
    editorKey && editor({ editorKey, readRecords, provider, renderPreview });
  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    );
    if (req.headers.host !== "127.0.0.1:" + req.socket.localPort)
      return res.writeHead(403).end();
    try {
      if (req.method !== "GET" || !["/", "/agent.json"].includes(req.url)) {
        if (edit) return await edit(req, res);
        return res.writeHead(404).end();
      }
      const entries = await Promise.all(
        Object.entries(readRecords()).map(async ([id, c]) => [
          id,
          await withGuidance(c, provider),
        ]),
      );
      const records = Object.fromEntries(entries);
      const json = req.url === "/agent.json";
      const output = json
        ? JSON.stringify(records, null, 2)
        : render(name, records, true);
      res
        .writeHead(200, {
          "Content-Type": json
            ? "application/json"
            : "text/html; charset=utf-8",
        })
        .end(output);
    } catch {
      res.writeHead(500).end("Check the component records and refresh.");
    }
  });
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      sanity: { type: "boolean" },
      edit: { type: "boolean" },
      record: { type: "string" },
    },
  });
  const read = (path) => JSON.parse(readFileSync(path, "utf8"));
  const name = read("package.json").name;
  if (values.edit && values.sanity)
    throw new Error("Use Sanity Studio to edit hosted guidance.");
  const editorKey = values.edit ? randomUUID() : undefined;
  // Single-component mode takes the reviewed agent.json produced by adopt.
  function readRecords() {
    if (!values.record) return read("contracts/contracts.json");
    const record = read(values.record);
    if (
      !record.id ||
      !record.sourceVersion ||
      !record.importPath ||
      !record.exportName ||
      !record.guidance
    )
      throw new Error("Use a reviewed agent.json from adopt.");
    return { [record.id]: record };
  }
  const server = docsServer({
    name,
    readRecords,
    editorKey,
    provider: values.sanity
      ? configuredSanity()
      : localProvider(resolve(".usoro/guidance")),
  });
  server.listen(Number(process.env.PORT ?? 4173), "127.0.0.1", () => {
    const root = "http://127.0.0.1:" + server.address().port;
    console.log(root);
    if (editorKey) console.log("Private editor " + root + "/edit#" + editorKey);
  });
}
