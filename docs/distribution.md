# Distribution and repository controls

## Preview release

The release policy is [release.json](../release.json). Original code in this repository is available under the [MIT License](../LICENSE). Keep the copyright and permission notice with copies. The hosted Figma starter file is not covered until its assets are audited. `publish` allows a release, but nothing is published until someone runs the publish command. Every release goes to the `preview` tag. Keep third-party notices, privately licensed site templates, local CMS data and credentials out of packages.

Build on Node 24 with a frozen install. Run `pnpm build`, `pnpm release:pack` and `pnpm test:consumer`. The output directory artifacts/packages contains UI, contracts, create-usoro and their integrity inventory. Packages use the `@usoro` scope. Source workspaces stay private. Review the exact package contents, including embedded templates, before any release.

### Publish from a terminal

npm can only trust a workflow for a package that already exists, so the first previews were published from a terminal. To publish again, sign in as an owner of the `usoro` organization and run this from a clean checkout of main:

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm release:pack
pnpm release:publish
pnpm release:publish --confirm
```

The fourth command is a rehearsal. The last one publishes UI, contracts and create-usoro in that order. It stops if the checkout differs from main. If a run is interrupted, run it again and it skips versions that are already up. npm can take a few minutes to serve a new version. Test a clean install before announcing it. To automate releases, configure trusted publishing for each package and use the workflow below.

### Test a package before release

To test from outside the repository, download the npm-preview artifact, unpack it and use absolute paths to the three tarballs. For a new workspace run the following from a fresh directory.

```sh
npm init -y
npm install /path/to/create-usoro-0.0.7.tgz
npx --no-install create-usoro studio
cd studio
npm install
npm run verify
```

The manual [distribution workflow](../.github/workflows/release.yml) runs in dry-run mode by default. The publish job needs the LICENSE file, publication enabled in release.json, an explicit publish dispatch on main, USORO_PUBLISH set to true, and an npm environment with registry trust configured per package for release.yml. Configure environment review and restrict it to main before enabling. Never store a registry token in a template. Avoid reusing a published version. For partial publication, inspect each registry version and integrity before a recovery release.

## Checks on main

[Usoro checks](../.github/workflows/ci.yml) runs three jobs on every PR and push to main. The optional live Sanity check runs on a manual dispatch. A skipped hosted integration cannot substitute for verification.

| Check | Evidence |
| --- | --- |
| parity | Scope plan, reference preview, regenerated files, types, tests, interactions, accessibility and failure screenshot when available |
| consumers | Installed tarballs, generated workspaces, shadcn registry regression and npm-preview archive |
| visual | Story images at 390 and 1280 pixels, PR base and head hashes and changed-image summary |

The visual job requires a successful capture. Differences are surfaced for review. Inspect added, removed and changed images before merging. For strict local comparison, set VISUAL_BASE to an earlier hashes.json and VISUAL_STRICT=true in the same browser environment.

### Install the ruleset

Run `pnpm protect:main` with GitHub CLI authenticated as an administrator of gideonibemerejr/usoro. It checks for existing rules and green Actions results on the current main SHA. Inspect [the rules](../.github/main.ruleset.json), then run `pnpm protect:main --apply` once. Verify the live checks again. The command refuses to overwrite existing protection.

The policy requires a pull request with resolved threads and all three checks on an up-to-date branch. It allows a solo maintainer to merge without a second reviewer. It blocks branch deletion and force pushes. To undo it, disable only the new Usoro main ruleset in the repository settings. A committed JSON file has no effect until activated.
