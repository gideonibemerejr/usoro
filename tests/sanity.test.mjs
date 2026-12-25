import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { custom } from "../examples/catalog.mjs";
import { identity, localProvider, withGuidance } from "../scripts/guidance.mjs";
import { sanityProvider, configuredSanity } from "../scripts/sanity.mjs";
import { docsServer } from "../scripts/serve-docs.mjs";

const key = identity(custom);
const content = {
  purpose: "Use one main action.",
  examples: ["Save changes"],
  cautions: ["Avoid competing actions."],
  links: ["https://example.com/buttons"],
};
const record = { ...key, ...content, revision: 3, _source: "published-button" };
function mock(result, kind = "named") {
  return sanityProvider({
    projectId: "testing",
    dataset: "example",
    request: async (url) => {
      assert.equal(url.searchParams.get("perspective"), "published");
      assert.equal(JSON.parse(url.searchParams.get("$importKind")), kind);
      for (const [k, v] of Object.entries(key))
        assert.equal(JSON.parse(url.searchParams.get("$" + k)), v);
      return { ok: !!result, json: async () => ({ result }) };
    },
  });
}
test("the same module can have different guidance for named and default exports", async () => {
  const button = {
    ...custom,
    importKind: "default",
    requiredCapabilities: ["enum-map", "default-import"],
  };
  const published = { ...record, importKind: "default" };
  assert.equal(
    (await withGuidance(button, mock([published], "default"))).guidance,
    content.purpose,
  );
  assert.equal(
    (await withGuidance(button, mock([record], "default"))).editorial.status,
    "unavailable",
  );
  assert.equal(
    (await withGuidance(custom, mock([published]))).editorial.status,
    "unavailable",
  );
});
test("incompatible, ambiguous, draft and unavailable Sanity data cannot replace the contract", async () => {
  assert.throws(() =>
    sanityProvider({ projectId: "foo.invalid/", dataset: "test" }),
  );
  for (const result of [
    null,
    [record, record],
    [{ ...record, _source: "drafts.secret" }],
    [{ ...record, _source: "versions.secret" }],
    [{ ...record, sourceVersion: "3.0.0" }],
    [{ ...record, links: ["javascript:danger"] }],
  ]) {
    const actual = await withGuidance(custom, mock(result));
    assert.deepEqual(actual, {
      ...custom,
      editorial: { status: "unavailable" },
    });
  }
  assert.equal(
    (await withGuidance(custom, mock([]))).editorial.status,
    "missing",
  );
});
test("HTML and agent JSON agree after a rollback across local and hosted providers", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "editorial-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const local = localProvider(root);
  local.publish(key, content, 0);
  local.publish(key, { ...content, purpose: "Second copy" }, 1);
  local.publish(key, local.history(key)[1], 2);
  const hosted =
    process.env.USORO_LIVE_SANITY === "1"
      ? configuredSanity()
      : mock([{ ...record, props: { danger: true } }]);
  if (process.env.USORO_LIVE_SANITY === "1")
    assert.equal(
      (await hosted.readPublished({ ...key, sourceVersion: "2.2.0" })).status,
      "missing",
    );
  async function views(provider) {
    const server = docsServer({
      name: "fixture",
      provider,
      readRecords: () => ({ button: custom }),
    });
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    try {
      const url = "http://127.0.0.1:" + server.address().port;
      const html = await (await fetch(url)).text();
      const agent = await (await fetch(url + "/agent.json")).json();
      assert.ok(html.includes(content.purpose) && html.includes("Revision 3"));
      assert.deepEqual(agent.button.props, custom.props);
      assert.equal(agent.button.guidance, content.purpose);
      return { html, agent };
    } finally {
      server.close();
    }
  }
  assert.deepEqual(await views(hosted), await views(local));
});
