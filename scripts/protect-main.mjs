import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
export const desired = JSON.parse(
  readFileSync(
    new URL("../.github/main.ruleset.json", import.meta.url),
    "utf8",
  ),
);
const checks = desired.rules.find((r) => r.type === "required_status_checks")
  .parameters.required_status_checks;
function api(path, body) {
  return JSON.parse(
    execFileSync(
      "gh",
      [
        "api",
        "--hostname",
        "github.com",
        "repos/gideonibemerejr/usoro/" + path,
        ...(body ? ["--method", "POST", "--input", "-"] : []),
      ],
      { encoding: "utf8", input: body ? JSON.stringify(body) : undefined },
    ),
  );
}
export function protect(request = api, apply = false) {
  const branch = request("branches/main");
  const active = request("rules/branches/main");
  const hasRequired = (rules) =>
    rules.some(
      (r) =>
        r.type === "required_status_checks" &&
        r.parameters.strict_required_status_checks_policy &&
        checks.every((expected) =>
          r.parameters.required_status_checks.some(
            (c) =>
              c.context === expected.context &&
              c.integration_id === expected.integration_id,
          ),
        ),
    );
  const matches = (rules) =>
    hasRequired(rules) &&
    desired.rules.every((d) => rules.some((r) => r.type === d.type));
  if (matches(active)) return "Main already has the required checks.";
  if (
    branch.protected ||
    active.length ||
    request("rulesets?per_page=100").some((r) => r.name === desired.name)
  )
    throw new Error(
      "Existing protections found. Review manually. Nothing changed.",
    );
  const runs = request(
    "commits/" + branch.commit.sha + "/check-runs?per_page=100",
  ).check_runs;
  for (const c of checks)
    assert.ok(
      runs.find((r) => r.name === c.context && r.app?.id === c.integration_id)
        ?.conclusion === "success",
      "Wait for a passing " + c.context + " on main",
    );
  if (!apply)
    return "Ready. Review .github/main.ruleset.json and run pnpm protect:main --apply as an administrator.";
  assert.equal(
    request("branches/main").commit.sha,
    branch.commit.sha,
    "Main moved. Recheck the new commit.",
  );
  const created = request("rulesets", desired);
  assert.ok(
    matches(request("rules/branches/main")),
    "Verify the new ruleset in GitHub settings.",
  );
  return "Active ruleset " + created.id;
}
if (import.meta.main) console.log(protect(api, process.argv[2] === "--apply"));
