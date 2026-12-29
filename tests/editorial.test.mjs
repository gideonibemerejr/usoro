import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { custom } from "../examples/catalog.mjs";
import {
  Conflict,
  identity,
  localProvider,
  withGuidance,
} from "../scripts/guidance.mjs";
import { docsServer } from "../scripts/serve-docs.mjs";

const key = identity(custom);
const copy = {
  purpose: "Use one main action.",
  examples: ["Save <changes>"],
  cautions: ["Avoid competing actions."],
  links: ["https://example.com/buttons"],
};
function workspace(t) {
  const path = mkdtempSync(join(tmpdir(), "guidance-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

test("the local provider persists compatible revisions and rejects a second writer", async (t) => {
  const path = workspace(t);
  const provider = localProvider(path);
  assert.deepEqual(provider.readPublished(key), { status: "missing" });
  const saved = provider.publish(key, copy, 0);
  const reopened = localProvider(path);
  assert.deepEqual(reopened.readPublished(key), saved);
  assert.deepEqual(
    reopened.readPublished(identity({ ...custom, importKind: "named" })),
    saved,
  );
  const separate = identity({ ...custom, importKind: "default" });
  assert.equal(reopened.readPublished(separate).status, "missing");
  assert.throws(() => provider.publish(key, copy, 0), Conflict);
  for (const change of [
    { sourceVersion: "2.2.0" },
    { importPath: "@other/ui" },
    { id: "link" },
    { exportName: "Link" },
  ]) {
    assert.equal(
      reopened.readPublished({ ...key, ...change }).status,
      "missing",
    );
  }
  const [folder] = readdirSync(path);
  writeFileSync(join(path, folder, "1.json"), "partial");
  const fallback = await withGuidance(custom, reopened);
  assert.equal(fallback.editorial.status, "unavailable");
  assert.equal(fallback.guidance, custom.guidance);
  assert.throws(() => provider.publish(key, copy, 1));
});

test("a CMS can supply only approved prose for the exact component and release", async (t) => {
  const local = localProvider(workspace(t));
  const valid = local.publish(key, copy, 0);
  const cms = {
    async readPublished(query) {
      assert.deepEqual(query, key);
      return { ...valid, props: {}, mappings: {}, internalNote: "staff only" };
    },
  };
  const expected = await withGuidance(custom, local);
  assert.deepEqual(await withGuidance(custom, cms), expected);
  assert.equal(expected.guidance, copy.purpose);
  assert.deepEqual(expected.props, custom.props);
  for (const readPublished of [
    () => ({ ...valid, sourceVersion: "2.0.0" }),
    () => ({ ...valid, status: "draft" }),
    () => ({ ...valid, links: ["javascript:alert(1)"] }),
    () => ({ ...valid, revision: 0 }),
    async () => {
      throw new Error("offline");
    },
  ]) {
    assert.deepEqual(await withGuidance(custom, { readPublished }), {
      ...custom,
      editorial: { status: "unavailable" },
    });
  }
});

async function start(t, editorKey = undefined) {
  const path = workspace(t);
  const records = { button: structuredClone(custom) };
  const server = docsServer({
    name: "Test",
    readRecords: () => records,
    provider: localProvider(path),
    editorKey,
  });
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  t.after(() => server.close());
  const root = "http://127.0.0.1:" + server.address().port;
  const post = (action, data, headers = {}) =>
    fetch(root + "/edit/" + action, {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        origin: root,
        "content-type": "application/json",
        authorization: "Bearer " + editorKey,
        ...headers,
      },
    });
  const agent = async () =>
    (await (await fetch(root + "/agent.json")).json()).button;
  const html = async () => (await fetch(root)).text();
  return { path, post, root, records, agent, html };
}

test("docs are read-only by default and the editor requires a private key and same origin", async (t) => {
  const docs = await start(t);
  assert.equal((await fetch(docs.root + "/edit")).status, 404);
  assert.equal((await docs.post("publish", {})).status, 404);
  const editor = await start(t, randomUUID());
  assert.equal(
    (await editor.post("open", {}, { authorization: "" })).status,
    403,
  );
  assert.equal(
    (await editor.post("publish", {}, { origin: "https://example.com" }))
      .status,
    403,
  );
  assert.equal((await fetch(editor.root + "/agent.json?draft=1")).status, 404);
});

test("private preview, publish, stale edit and restore round-trip through both public readers", async (t) => {
  const { post, path, agent, html, records } = await start(t, randomUUID());
  const open = async () => (await post("open", {})).json();
  const preview = async ({ id, base }, content) => {
    const result = await post("preview", { id, base, content });
    assert.equal(result.status, 200);
    const { ticket, html } = await result.json();
    return { id, base, ticket, html };
  };
  const original = await open();
  const first = await preview(original, {
    ...copy,
    props: {},
    importPath: "wrong",
  });
  const competing = await preview(original, {
    ...copy,
    purpose: "Competing edit",
  });
  assert.match(first.html, /Save &lt;changes&gt;/);
  assert.deepEqual(readdirSync(path), []);
  assert.equal((await agent()).guidance, custom.guidance);
  assert.ok(!(await html()).includes(copy.purpose));
  assert.equal(
    (await post("publish", { ...first, content: { purpose: "unseen" } }))
      .status,
    200,
  );
  assert.equal((await post("publish", competing)).status, 409);
  assert.equal((await post("publish", first)).status, 409);
  const live = await agent();
  assert.equal(live.guidance, copy.purpose);
  assert.deepEqual(live.mappings, custom.mappings);
  assert.deepEqual(live.props, custom.props);
  assert.equal(live.importPath, custom.importPath);
  assert.equal(live.editorial.revision, 1);
  assert.match(await html(), /Guidance · Revision 1/);
  assert.match(await html(), /Save &lt;changes&gt;/);
  assert.ok((await html()).includes(copy.purpose));
  const next = await preview(await open(), { ...copy, purpose: "Second copy" });
  assert.equal((await post("publish", next)).status, 200);
  const version = await open();
  const restore = await preview(version, version.history[1]);
  assert.equal((await post("publish", restore)).status, 200);
  assert.deepEqual(
    (await open()).history.map((v) => v.revision),
    [3, 2, 1, 0],
  );
  assert.equal((await agent()).guidance, copy.purpose);
  assert.match(await html(), /Guidance · Revision 3/);
  assert.ok(!(await html()).includes("Second copy"));
  assert.deepEqual(records.button, custom);
});

test("invalid drafts, absent previews and a changed contract cannot publish", async (t) => {
  const { post, agent, records } = await start(t, randomUUID());
  const { id, base } = await (await post("open", {})).json();
  for (const content of [
    { ...copy, links: ["data:text/html,x"] },
    { ...copy, purpose: " " },
  ]) {
    assert.equal((await post("preview", { id, base, content })).status, 400);
  }
  assert.equal(
    (await post("publish", { id, base, content: copy })).status,
    409,
  );
  const { ticket } = await (
    await post("preview", { id, base, content: copy })
  ).json();
  records.button.props.appearance.push("new");
  assert.equal((await post("publish", { id, base, ticket })).status, 409);
  assert.equal((await agent()).editorial.status, "missing");
});
