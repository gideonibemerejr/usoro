import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { protect, desired } from "../scripts/protect-main.mjs";
test("enable only observed, passing Actions jobs and preserve existing rules", () => {
  let protectedBranch = false;
  let rules = [];
  let writes = 0;
  const check_runs = ["parity", "visual", "consumers"].map((name) => ({
    name,
    conclusion: "success",
    app: { id: 15368 },
  }));
  const ci = readFileSync(".github/workflows/ci.yml", "utf8");
  for (const { name } of check_runs)
    assert.ok(ci.includes("\n  " + name + ":\n"));
  function request(path, body) {
    if (path === "branches/main")
      return { protected: protectedBranch, commit: { sha: "a" } };
    if (path === "rules/branches/main") return rules;
    if (path.startsWith("rulesets?")) return [];
    if (path.startsWith("commits/")) return { check_runs };
    assert.equal(path, "rulesets");
    assert.deepEqual(body, desired);
    writes++;
    rules = body.rules;
    return { id: 83 };
  }
  protect(request);
  protectedBranch = true;
  assert.throws(() => protect(request, true), /Existing/);
  protectedBranch = false;
  check_runs[0].conclusion = "failure";
  assert.throws(() => protect(request, true), /parity/);
  assert.equal(writes, 0);
  check_runs[0].conclusion = "success";
  assert.match(protect(request, true), /83/);
  assert.match(protect(request, true), /already/);
  assert.equal(writes, 1);
});
