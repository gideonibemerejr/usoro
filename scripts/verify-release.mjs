import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const policy = json("release.json");
assert.equal(policy.publish, true, "Public distribution has not been approved");
assert.ok(
  policy.license &&
    policy.license !== "UNLICENSED" &&
    readFileSync("LICENSE", "utf8").trim(),
);
const dir = "artifacts/packages/";
const inventory = json(dir + "inventory.json");
assert.deepEqual(
  inventory.map((x) => x.name),
  ["@gideonjr/ui", "@gideonjr/contracts", policy.generatorName],
);
for (const { filename, licensed, integrity } of inventory) {
  assert.ok(licensed);
  assert.match(filename, /^[a-z0-9.-]+\.tgz$/);
  assert.equal(
    "sha512-" +
      createHash("sha512")
        .update(readFileSync(dir + filename))
        .digest("base64"),
    integrity,
  );
}
