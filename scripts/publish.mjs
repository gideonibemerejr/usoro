import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

// Rehearses by default. Pass --confirm to publish the reviewed tarballs.
const { values } = parseArgs({ options: { confirm: { type: "boolean" } } });
const dir = "artifacts/packages/";
const { tag } = JSON.parse(readFileSync("release.json", "utf8"));
const run = (cmd, args) =>
  execFileSync(cmd, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

function published(name, version) {
  try {
    return JSON.parse(
      run("npm", ["view", `${name}@${version}`, "dist.integrity", "--json"]) ||
        "null",
    );
  } catch (error) {
    if (/E404/.test(String(error.stdout) + error.stderr)) return null;
    throw error;
  }
}

await import("./verify-release.mjs");
const inventory = JSON.parse(readFileSync(dir + "inventory.json", "utf8"));
if (values.confirm) {
  if (run("git", ["status", "--porcelain"]))
    throw new Error("Commit or discard local changes before publishing.");
  run("git", ["fetch", "origin", "main"]);
  if (
    run("git", ["rev-parse", "HEAD"]) !==
    run("git", ["rev-parse", "origin/main"])
  )
    throw new Error("Publish from the latest origin/main.");
  console.log("Publishing as " + run("npm", ["whoami"]));
}

for (const { name, version, filename, integrity } of inventory) {
  const existing = published(name, version);
  if (existing) {
    if (existing !== integrity)
      throw new Error(
        `${name}@${version} is on npm with different contents. Bump the version.`,
      );
    console.log(`${name}@${version} is already published. Skipped.`);
    continue;
  }
  const args = ["publish", "./" + dir + filename];
  args.push("--access", "public", "--tag", tag, "--ignore-scripts");
  if (!values.confirm) args.push("--dry-run");
  execFileSync("npm", args, { stdio: "inherit" });
}
if (!values.confirm)
  console.log("Rehearsal only. Add --confirm to publish to npm.");
