# Usoro

**Design engineering infrastructure by Gideon Jr.** · Private docs preview 0.0.4 · UI and contracts 0.0.3

## Run the Syntax documentation

This workspace includes the licensed Tailwind Plus Syntax TypeScript application in `apps/docs`. Keep this archive private. Use the separate core archive for development without the licensed docs. Review `apps/docs/LICENSE.md` before sharing or publishing.

For a quick look, use Node 24 in the extracted usoro directory. Start the bundled build with `node apps/docs/preview.mjs` and visit http://127.0.0.1:4173. Stop it with Ctrl+C. This preview uses the files in apps/docs/out.

For development, use Node 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm docs
```

Open http://localhost:3000. The homepage compares a Primary Button across three catalogs. Use Ctrl+K or Cmd+K to search. The profile demo shares its implementation with Storybook and simulates a failed save.

- Run `pnpm docs:build` to regenerate the references and build the static Next.js site in `apps/docs/out`. Use a web server with clean URLs and support for Next static export files.
- Run `pnpm test:docs` after the build. Set CHROME_PATH to a Chrome or Chromium executable. The test serves the export via request interception.
- Edit prose in `apps/docs/src/app/**/page.md`. The Markdoc lab tag renders the React examples. Edit records in `examples/catalog.mjs` and run `pnpm docs:prepare` after a change. Generated JSON is read at build time.
- Colors and typography live in `apps/docs/src/styles/usoro.css`. Brand assets are specific to this instance. No hosted CMS, login or paid service is required to run the local pages.

## Project overview

[Usoro](https://nkowaokwu.com/word?word=usoro) is an Igbo word for a system, pattern or process. Use the tools together or add a single capability to an existing design system.

- **Existing team** — Start with the three Button catalogs below. Keep your own component names, imports, tokens and conventions.
- **Designers** — Open the [Figma starter](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95) and inspect the profile editing pattern.
- **New project** — Run Storybook locally to explore all three React components. The generator is still planned.

Usoro is the product name. The private workspace still uses `@gideonjr/ui` and `@gideonjr/contracts`. These imports work inside this repository. No public npm release is required.

The violet theme lives in `.storybook/usoro.css`. Remove that import to compare the blue default used in Figma. Theme changes do not affect a consuming team's defaults.

## Run the comparison

Use Node 24 and pnpm 11.25.0. From this directory run

```sh
pnpm install --frozen-lockfile
pnpm test
```

This builds both packages, checks TypeScript, generates Markdown and JSON in docs/generated, then runs the tests. Run `pnpm reference` again after changing examples/catalog.mjs. The existing catalog models the native-only API from the earlier Turborepo example. The custom catalog is fictional.

| Request | Existing native Button | Custom library | Starter |
| --- | --- | --- | --- |
| Variant = Primary | Request review | appearance="brand" | variant="primary" |
| Focus = Visible | Design only | Design only | Design only |

## Adopt only the contract

Build packages/contracts and use its component subpath with Zod. No React, Figma or CMS dependency. Copy one example record and declare the actual package version, import, supported values, guidance and mappings. Use resolve for each design choice. A review result must go to the maintainer before generating code. Never turn visual emphasis into form submission. The current records are hand-authored. Checking their accuracy against installed code remains a maintainer responsibility.

## Use the starter in a workspace React 19 app

```tsx
import '@gideonjr/ui/theme.css'
import { Button } from '@gideonjr/ui/button'

export function Save() {
  return <Button type="submit" variant="primary">Save changes</Button>
}
```

Use within a form. Override --gj-color-action and --gj-color-on-action together and check contrast. No packages have been published.

## Try the profile editor

Run `pnpm storybook` after installing and open Patterns → Profile → Save And Retry. Edit the name and toggle visibility with Space. A single character triggers validation. The first valid submission simulates a failure. Retry succeeds with the edits intact. Cancel restores the original fixture. This demo has no backend.

Run `pnpm build:storybook` then `pnpm test:browser` to test the static build. Set CHROME_PATH to a local Chromium or Chrome executable if it isn't /usr/bin/chromium. The test loads the static files directly and does not need a web server.

## Editable design and Code Connect

[Start here](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95) · [Edit profile](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=7-12)

The three figma/*.figma.ts templates reference the original component sets. Run `pnpm figma:parse` locally. Before using a duplicate, replace each url directive with the corresponding new set link and adapt imports. Recheck Label and variant names. Do not publish against the original file. Local parsing does not verify Dev Mode. The checkbox snippet requires a state setter and a live selected value in the consuming app. Invalid fields require validationMessage from the form. The legacy development plugin creates only the original Button preview.

## Scope

This is an original Turbo workspace. The design variables and hand-maintained catalogs are not synced automatically. Remaining work includes live Code Connect, duplicate verification, Chromatic baselines, additional accessibility checks, CMS providers, a redistributable docs app, Changesets and the project generator. npm scope and distribution licenses remain undecided.
