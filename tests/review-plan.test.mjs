import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { plan, route } from "../scripts/review-plan.mjs";

test("docs keep the four core checks and UI gets all six without assuming installed skills", () => {
  assert.deepEqual(route(["README.md"]).critics, [
    "intent",
    "correctness",
    "security",
    "conventions",
  ]);
  const review = route([".storybook/preview.ts", "packages/ui/src/theme.css"]);
  assert.equal(review.critics.length, 6);
  assert.ok(review.skills.every((s) => s.status === "unresolved"));
  const known = route(
    [".github/workflows/ci.yml"],
    ["vercel:react-best-practices"],
  );
  assert.equal(known.skills.filter((s) => s.status === "available").length, 1);
  assert.ok(
    known.skills.some(
      (s) =>
        s.names.includes("chromatic-setup-ci") &&
        s.status === "unavailable" &&
        s.fallback,
    ),
  );
  assert.ok(
    !route(["contracts/components/button.json"]).critics.includes("react"),
  );
});

test("snapshot and stacked diffs include hidden files and both names, reject incomplete scope", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "usoro-review-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync("git", args, { cwd, encoding: "utf8", stdio: "pipe" }).trim();
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.invalid");
  mkdirSync(join(cwd, "stories"));
  writeFileSync(join(cwd, ".note"), "initial");
  writeFileSync(join(cwd, "stories/a b.tsx"), "example");
  git("add", ".");
  git("commit", "-qm", "base");
  const base = git("rev-parse", "HEAD");
  assert.throws(() => plan("main", cwd), /No committed/);
  assert.throws(() => plan("missing", cwd));
  git("switch", "-qc", "feature");
  git("mv", "stories/a b.tsx", "example.txt");
  assert.throws(() => plan("main", cwd), /clean/);
  git("commit", "-qm", "rename");
  const diff = plan("main", cwd);
  assert.equal(diff.start, base);
  assert.deepEqual(diff.files, ["example.txt", "stories/a b.tsx"]);
  assert.ok(diff.critics.includes("react"));
  assert.deepEqual(plan("--all", cwd).files, [".note", "example.txt"]);
  assert.equal(diff.reviewed, false);
  writeFileSync(join(cwd, "untracked"), "pending");
  assert.throws(() => plan("--all", cwd), /clean/);
});
