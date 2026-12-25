# Usoro

**Design engineering infrastructure by Gideon Jr.** · Preview 0.0.7

[Usoro](https://nkowaokwu.com/word?word=usoro) is an Igbo word for a system, pattern or process. Use the tools together or add a single capability to an existing design system.

- **Existing team** — Start with the three Button catalogs below. Keep your own component names, imports, tokens and conventions.
- **Designers** — Open the [Figma starter](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95) and follow the [free Figma guide](figma/START.md). Download figma/handoff.html and open it locally without npm or Dev Mode.
- **React teams** — [Install individual components with shadcn](docs/registry.md) and edit the source in your app.
- **New project** — Create a local workspace with the layers you need.

Usoro is the product name. The workspace uses `@gideonjr/ui` and `@gideonjr/contracts`. These imports work inside this repository. No public npm release is required.

Edit [the shared theme](packages/ui/src/theme.css) and run `pnpm theme`. Storybook, the library and docs use the same semantic colors. Apply the regenerated palette to a Figma copy with the local plugin.

[Check the MVP criteria](docs/acceptance.md) · [Test the package previews](docs/distribution.md) · [Use a different CMS](docs/editorial.md#use-sanity-studio)

[MVP tracker](https://github.com/gideonibemerejr/usoro/issues/22) · [Milestones through 1.0](https://github.com/gideonibemerejr/usoro/milestones)

See [Component authoring](docs/authoring.md) for typed variants, state callbacks and styling hooks.

## Bring one existing component

[Download the offline comparison](docs/generated/button-comparison.html) and open it in a browser. Choose Primary in three libraries. One uses `appearance="brand"`, one cannot express emphasis, and Usoro uses `variant="primary"`. Native form behavior stays independent.

To try a component from your own library, generate only contracts and docs from a Usoro checkout with Node 24.

```sh
node scripts/create-usoro.mjs team-guide --layers contracts,docs
cd team-guide
npm install
npm run adopt -- docs/button.example.json button-preview
```

Open `button-preview/index.html` for the human reference or `button-preview/handoff.html` to try a choice offline. The same directory contains `reference.md` and `agent.json`. Only Zod is required. The generator does not inspect an installed component or contact Figma.

If your Button is a **default export**, try `npm run adopt -- docs/button.default.json default-preview` in the same workspace. In this [CVA example](docs/generated/defaultButton.json), the design choices Primary and Medium become the following JSX.

```tsx
import Button from "@/ui/action"

<Button variant="default" size="default">Save</Button>
```

The app owns the component and the alias. These choices depend on the team's mappings. [Check the import against your app](docs/contracts.md#verify-an-existing-button) before trusting generated snippets.

Copy the example to a separate JSON file and enter your actual import, export, installed version, tokens, guidance and choices. Run the command with this record and a new destination. Adoption validates the input and refuses to overwrite an existing directory. It does not replace the six starter records. See the [contract guide](docs/contracts.md) to integrate reviewed records into a catalog.

In the monorepo after installing dependencies, the equivalent is `pnpm adopt docs/generated/custom.json button-preview`.

## Edit guidance locally

Run `pnpm docs:edit` from this checkout, or `npm run docs:edit` in a generated docs workspace. Open the private link printed in your terminal. Preview a change, publish it locally, then compare the refreshed docs with `/agent.json`. Both readers use the same revision.

To use the existing Button from the adoption example, run `npm run docs:edit -- --record button-preview/agent.json` inside `team-guide`. See [the editorial guide](docs/editorial.md) for restoration, local storage and the CMS interface.

## Create a workspace

Use Node 24 from a checkout of this repository. The local preview creates a new directory under your current working directory. It never installs dependencies automatically. No npm publication or hosted credentials are required.

```sh
node scripts/create-usoro.mjs studio
cd studio
npm install
npm run check
npm run contracts
npm run figma:parse
npm run storybook
```

Start `npm run docs` in a second terminal in the generated directory. The local reference at http://127.0.0.1:4173 reads the contract bundle on refresh. It contains no licensed template assets.

For an independent install, run one of these examples from the checkout.

```sh
node scripts/create-usoro.mjs atlas --layers contracts
node scripts/create-usoro.mjs palette --layers ui,docs
node scripts/create-usoro.mjs bindings --layers figma
node scripts/create-usoro.mjs reference --layers docs
node scripts/create-usoro.mjs team-checks --layers quality
```

Choose any combination of ui, contracts, figma, docs and quality. Quality adds an independent GitHub workflow, review planner, lint rules and tests for selected layers. Run `npm run verify` after install. The generated README lists the available commands. The Figma layer includes local templates and a link to the original starter. Duplicate the file manually and rebind the URLs before publishing. Docs without contracts use a snapshot. The contracts layer includes example records that need your own API details.

Use a fresh lowercase name. Existing directories, files and symlinks are refused. A failed copy leaves the destination available for retry. If a process is forcibly killed, inspect any hidden staging directory before removing it. If npm install is interrupted, rerun it inside the generated directory. Keep your edits there.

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

## Find a component contract

Edit one JSON file per starter component under [contracts/components](contracts/components). Run `pnpm contracts` to rebuild the [manifest](contracts/manifest.json), [schema](contracts/component.schema.json) and [combined bundle](contracts/contracts.json). Use the manifest for discovery or the bundle for a single request. The existing and custom Button adapters stay in examples/catalog.mjs so their shared Button id cannot shadow the starter.

Run `pnpm reference` to refresh the comparison docs and `pnpm registry` to update installable items. The registry payload at r/contracts.json installs the tooling. Teams supply their own reviewed component records.

## Adopt only the contract

With the [registry configured](docs/registry.md), run `npx shadcn@4.24.1 add @usoro/contracts`. This copies the validator, resolver, index generator, fictional Button example and [adaptation guide](docs/contracts.md) into your lib directory. Only Zod is added. Your existing components and agent instructions stay untouched.

Without shadcn, build packages/contracts and use its component subpath with Zod. No React, Figma or CMS dependency. Copy one example record and declare the actual package version, import, supported values, guidance and mappings. Use resolve for each design choice. A review result must go to the maintainer before generating code. Never turn visual emphasis into form submission. The current records are hand-authored. Checking their accuracy against installed code remains a maintainer responsibility.

## Use the starter in a workspace React 19 app

```tsx
import '@gideonjr/ui/theme.css'
import { Button } from '@gideonjr/ui/button'

export function Save() {
  return <Button type="submit" variant="primary">Save changes</Button>
}
```

Use within a form. Override --gj-color-action and --gj-color-on-action together and check contrast. No packages have been published.

## Review a transaction

Run `pnpm storybook` and open Components → Dialog → Transaction Review. Edit the note on fictional transaction TX-1042. The first save fails intentionally. Retry to save in memory. Escape or Cancel discards the current draft and returns focus to the trigger. Read Only has no edit controls. There is no backend.

```tsx
import { Button } from "@gideonjr/ui/button"
import { Dialog } from "@gideonjr/ui/dialog"

export function Payment() {
  return (
    <Dialog title="Payment details" trigger={<Button>View details</Button>}>
      <p>Payment TX-1042 was received on December 18.</p>
    </Dialog>
  )
}
```

Use a React Aria compatible trigger. Provide a visible title and localize closeLabel when needed. For controlled use, pass isOpen and onOpenChange together. Outside clicks dismiss only with isDismissable. The [Dialog contract](contracts/components/dialog.json) includes composition metadata. Its Figma choices are proposed. The generator only emits Code Connect templates for the three original sets.

## Try the profile editor

Run `pnpm storybook` after installing and open Patterns → Profile → Save And Retry. Edit the name and toggle visibility with Space. A single character triggers validation. The first valid submission simulates a failure. Retry succeeds with the edits intact. Cancel restores the original fixture. This demo has no backend.

Run `pnpm build:storybook` then `pnpm test:browser` to test the static build. Set CHROME_PATH to a local Chromium or Chrome executable if it isn't /usr/bin/chromium. The test loads the static files directly and does not need a web server.

## Editable design and Code Connect

[Start here](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95) · [Edit profile](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=7-12)

The three figma/*.figma.ts templates reference the original component sets. Run `pnpm figma:parse` locally. Before using a duplicate, replace each url directive with the corresponding new set link and adapt imports. Recheck Label and variant names. Do not publish against the original file. Local parsing does not verify Dev Mode. The checkbox snippet requires a state setter and a live selected value in the consuming app. Invalid fields require validationMessage from the form. The legacy development plugin creates only the original Button preview.

## Scope

This is an original Turbo workspace. The design variables and hand-maintained catalogs are not synced automatically. Remaining work includes live Code Connect, duplicate verification, Chromatic baselines, additional accessibility checks, a hosted CMS adapter, redistributable documentation, Changesets and public CLI distribution. npm scope and distribution licenses remain undecided.

## Filter the transaction queue

In Components → Dialog → Transaction Review, choose Flagged and type “pa”. The flagged transaction stays visible until you select Payroll. That account has only a cleared transaction, so the queue shows an empty state. Reset filters restores both rows.

```tsx
import { Select } from "@gideonjr/ui/select"
import { Combobox } from "@gideonjr/ui/combobox"

export function Filters() {
  return (
    <>
      <Select label="Status" items={[{ id: "flagged", label: "Flagged" }, { id: "cleared", label: "Cleared" }]} />
      <Combobox label="Account" items={[{ id: "pay", label: "Payroll" }, { id: "op", label: "Operating" }]} />
    </>
  )
}
```

Use stable, unique IDs and pass `value` and `onChange` for controlled selection. Set `isDisabled` on an unavailable item. Combobox filters locally by default. For remote data, pass `filterMode="external"`, `inputValue` and `onInputChange`. Keep the query separate from the selected ID. When controlling both, update the displayed label on selection.

The [async story](stories/combobox.stories.tsx) uses `useOptionSearch(query, load)` with a stable loader accepting a query and AbortSignal. The hook ignores superseded results and returns items, status and retry. The example simulates latency and failure locally. The [Select](contracts/components/select.json) and [Combobox](contracts/components/combobox.json) design mappings are proposals pending Figma verification.

## Review Usoro

Use [the six-critic review guide](docs/review.md) for a whole-project audit or pre-PR review. Run `pnpm review:all` to plan a full audit and `pnpm review:checks` for local verification. Optional visual uploads are disabled by default.
