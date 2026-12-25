import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { profile } from "./usoro.review.mjs";

export function route(files, inventory, config = profile) {
  if (!files.length) throw new Error("No committed changes to review");
  const critics = new Set(config.always);
  const checks = new Set([
    "Identify the R1–R8 criterion and adoption path. Record evidence and skipped checks.",
  ]);
  const skills = [];
  for (const rule of config.rules) {
    const paths = files.filter(rule.match);
    if (!paths.length) continue;
    critics.add(rule.critic);
    rule.checks.forEach((check) => checks.add(check));
    for (const { names, fallback } of rule.guides ?? []) {
      const name = names.find((candidate) => inventory?.includes(candidate));
      const status =
        inventory === undefined
          ? "unresolved"
          : name
            ? "available"
            : "unavailable";
      skills.push({
        critic: rule.critic,
        names,
        name: name ?? null,
        status,
        fallback,
      });
    }
  }
  return { critics: [...critics], skills, checks: [...checks] };
}

export function plan(base = "origin/main", cwd = process.cwd(), inventory) {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: "pipe",
      maxBuffer: 16 * 1024 * 1024,
    });
  if (git("status", "--porcelain", "--untracked-files=normal"))
    throw new Error(
      "Use a clean checkout. Commit or set aside local changes first.",
    );
  const commit = (ref) =>
    git("rev-parse", "--verify", "--end-of-options", ref + "^{commit}").trim();
  const head = commit("HEAD");
  const all = base === "--all";
  const target = all ? null : commit(base);
  const start = all ? null : git("merge-base", target, head).trim();
  // Include both sides of a rename and preserve spaces and newlines in filenames.
  const names = all
    ? git("ls-tree", "-r", "-z", "--name-only", head)
    : git(
        "diff",
        "--no-ext-diff",
        "--no-textconv",
        "--no-renames",
        "--name-only",
        "-z",
        start,
        head,
        "--",
      );
  const files = names.split("\0").filter(Boolean);
  return {
    scope: all ? "repository" : "diff",
    head,
    target,
    start,
    files,
    ...route(files, inventory),
    reviewed: false,
  };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    if (process.argv.length > 3) throw new Error("Pass one base ref or --all");
    const inventory = process.env.REVIEW_SKILLS?.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    console.log(
      JSON.stringify(plan(process.argv[2], process.cwd(), inventory), null, 2),
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
