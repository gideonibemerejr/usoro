import { themeCSS } from "./theme.mjs";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { Conflict, digest, fields, identity } from "./guidance.mjs";
import { importFor } from "./choices.mjs";

async function body(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw new RangeError();
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

// The edit session is local to this process. No route lists private previews.
export function editor({ editorKey, readRecords, provider, renderPreview }) {
  const tickets = new Map();
  return async (req, res) => {
    const reply = (status, data) =>
      res
        .writeHead(status, {
          "Content-Type": "application/json",
        })
        .end(JSON.stringify(data));
    const fail = (status, error) => reply(status, { error });
    if (req.method === "GET" && ["/edit", "/editor.mjs"].includes(req.url)) {
      const js = req.url === "/editor.mjs";
      const file = new URL(
        js ? "./editor.mjs" : "./editor.html",
        import.meta.url,
      );
      return res
        .writeHead(200, {
          "Content-Type":
            (js ? "text/javascript" : "text/html") + "; charset=utf-8",
        })
        .end(
          js
            ? readFileSync(file)
            : readFileSync(file, "utf8").replace("/* tokens */", themeCSS()),
        );
    }
    if (
      req.method !== "POST" ||
      !["/edit/open", "/edit/preview", "/edit/publish"].includes(req.url)
    )
      return res.writeHead(404).end();
    if (
      req.headers.origin !== "http://" + req.headers.host ||
      req.headers.authorization !== "Bearer " + editorKey ||
      req.headers["content-type"] !== "application/json"
    )
      return fail(403, "Open the private link printed by the local editor.");

    let input;
    try {
      input = await body(req);
    } catch {
      return fail(400, "Check your draft and keep it under 64 KB.");
    }
    if (!input || typeof input !== "object")
      return fail(400, "Invalid request.");
    try {
      const records = readRecords();
      const id = input.id ?? Object.keys(records)[0];
      if (typeof id !== "string" || !Object.hasOwn(records, id))
        throw new Conflict();
      const record = records[id];
      const key = identity(record);
      const history = provider.history(key);
      const revision = history[0]?.revision ?? 0;
      const base = digest([record, revision]);
      if (req.url === "/edit/open") {
        return reply(200, {
          id,
          base,
          key,
          importStatement: importFor(record),
          components: Object.entries(records).map(([value, item]) => [
            value,
            item.exportName,
          ]),
          html: renderPreview(
            record,
            history[0] ?? { purpose: record.guidance },
          ),
          history: [
            ...history,
            {
              revision: 0,
              purpose: record.guidance,
              examples: [],
              cautions: [],
              links: [],
            },
          ],
        });
      }
      if (input.base !== base) throw new Conflict();
      if (req.url === "/edit/preview") {
        let content;
        try {
          content = fields(input.content);
        } catch (error) {
          return fail(400, error.message);
        }
        const html = renderPreview(record, content);
        const ticket = randomUUID();
        if (tickets.size >= 32) tickets.delete(tickets.keys().next().value);
        tickets.set(ticket, {
          id,
          base,
          content,
          expires: Date.now() + 900000,
        });
        return reply(200, { html, ticket });
      }
      const pending = tickets.get(input.ticket);
      tickets.delete(input.ticket);
      if (
        !pending ||
        pending.expires <= Date.now() ||
        pending.id !== id ||
        pending.base !== base
      )
        return fail(409, "Preview the current draft again before publishing.");
      const saved = provider.publish(key, pending.content, revision);
      return reply(200, { revision: saved.revision });
    } catch (error) {
      if (error instanceof Conflict)
        return fail(
          409,
          "The component or its guidance changed. Copy your edits and reopen the private link.",
        );
      return fail(503, "Check the local guidance store before trying again.");
    }
  };
}
