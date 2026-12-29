# Usoro

**Design engineering infrastructure for teams that already have a design system.**

[Usoro](https://nkowaokwu.com/word?word=usoro) is an Igbo word for a system, pattern or process. It connects a team's Figma file, component code, usage guidance and coding agents through one reviewed contract per component. Take the whole system or adopt one part, and keep your own names, imports and tokens either way.

By [Gideon Ibemere, Jr](https://gideonjr.dev) · Preview 0.0.7 · [Product contract](#the-product-contract) · [Quickstart](#quickstart) · [Roadmap](#roadmap) · [Docs](#documentation)

> This README describes the product Usoro is being built to be. The [product contract](#the-product-contract) marks what the preview does today and what is still ahead.

## The problem

A designer picks `Variant = Primary` in Figma. What should a developer, or an agent, write in code?

It depends on which Button the app imports.

| Button | What it accepts | What Primary means |
| --- | --- | --- |
| A team's own library (example) | `appearance`: `brand`, `quiet` | `appearance="brand"` |
| Usoro starter | `variant`: `primary`, `secondary` | `variant="primary"` |
| A native-only Button (example) | `type`: `button`, `reset`, `submit` | Nothing yet. Ask the maintainer. |

The third row is why this project exists. An agent that guesses `type="submit"` has written code that looks plausible and can submit a form nobody asked it to submit.

Visual choices, component APIs and usage guidance usually evolve in separate places. People fill the gaps by asking each other. Agents fill them by guessing.

## How it works

Each component has one JSON record that says what the component accepts and how design terms translate to code. Every reader works from that record.

```mermaid
flowchart LR
  F[Figma choices] --> C
  A[Component API] --> C
  G[Usage guidance] --> C
  C[Reviewed contract] --> H[Docs for people]
  C --> J[JSON for agents]
  C --> O[Offline design handoff]
```

This is the part of a record that translates Primary for a team with its own library:

```json
{
  "id": "button",
  "sourceVersion": "2.1.0",
  "importPath": "@example/controls",
  "props": { "appearance": ["brand", "quiet"] },
  "mappings": {
    "Variant": {
      "prop": "appearance",
      "values": { "Primary": "brand", "Secondary": "quiet" }
    }
  }
}
```

Resolving a design choice against a record gives one of four answers:

| Result | Meaning | What to do |
| --- | --- | --- |
| `mapped` | The choice has a supported prop and value | Use it |
| `text-binding` | The choice is free text, such as a label | Pass the text to the named prop |
| `design-only` | The choice is an interaction state, such as Hover | Leave it out of the props |
| `review` | The record has no supported answer | Stop and ask the maintainer |

`review` is a real result, with the component, version and reason attached. An agent gets a specific question to bring back instead of a blank to fill.

## Quickstart

You need Node 24. No accounts are required.

```sh
npx create-usoro@preview team-guide --layers contracts,docs
cd team-guide
npm install
npm run adopt -- docs/button.example.json button-preview
```

Open `button-preview/index.html`. You'll see Primary translated to `appearance="brand"` for a fictional team's Button. The same directory has `agent.json` for coding agents, `reference.md`, and `handoff.html`, where a designer can try choices offline.

To use your own component, copy the example record, fill in your real import, version, props and mappings, and run `adopt` with a new destination. The [contract guide](docs/contracts.md) covers each field.

If your Button is a **default export**, run `npm run adopt -- docs/button.default.json default-preview` in the same workspace. In this [CVA example](docs/generated/defaultButton.json), Primary and Medium become:

```tsx
import Button from "@/ui/action"

<Button variant="default" size="default">Save</Button>
```

Your app owns the component and the alias, so [check the import against your app](docs/contracts.md#verify-an-existing-button) before trusting a generated snippet.

## Pick a starting point

The primary user is a design engineer joining an established team. They should be able to find one missing capability and add only that.

| You have | Start here | You keep |
| --- | --- | --- |
| An existing component library | [Map one component](#quickstart) with the contract alone | Component names, imports, tokens |
| An existing Figma library | [Bind your Button](figma/START.md#bring-your-own-figma-button) to the UI package | Your file, property names, values |
| An existing CMS | [Connect a provider](docs/editorial.md#connect-another-cms) for usage guidance | Your editor, roles, history |
| Figma and no code | [Duplicate the starter](figma/START.md) on a free plan | One local file, no npm or Dev Mode |
| Nothing yet | [Create a workspace](docs/usage.md#create-a-workspace) with every layer | A foundation you can edit |

React teams can also [install single components with shadcn](docs/registry.md) and own the source.

When these paths compete, independent adoption wins. Defaults that only suit the starter stay in the generator.

## The product contract

These eight requirements define Usoro 1.0. Each one is a promise to the person using it, and a release needs evidence for it.

| | The promise | In the preview | Still ahead |
| --- | --- | --- | --- |
| **R1 Installation** | One command creates a named system with Storybook and docs, and never overwrites existing files | Works from npm with `npx create-usoro@preview` | Recorded clean installs for every layer |
| **R2 Design parity** | Every supported Figma choice becomes a valid prop, an explicit translation or a documented design-only state | Six local sets, checked against simulated files | Verification on a real duplicate and in Dev Mode |
| **R3 Customization** | One theme change reaches the library, stories, docs and Figma | UI, docs and the plugin palette share tokens | Comparison against live Figma modes |
| **R4 Quality** | Every component has a typed API, keyboard behavior, accessible naming and a visual baseline | Automated type, keyboard, axe and screenshot checks | Manual assistive technology checks |
| **R5 Knowledge** | People and agents read the same released facts, and an unsupported choice says what is missing | Docs, agent JSON and handoff come from one record | A repeat check on each release candidate |
| **R6 Editorial access** | A writer previews, publishes and restores guidance without a code change, and drafts stay private | Local editor and Sanity reader behind one interface | Permission and Studio review per deployment |
| **R7 Portability** | A team keeps its names and imports, and can replace the CMS without touching components | Existing-code fixture and a provider swap | Recorded runs of all five starting points |
| **R8 Maintenance** | Upgrades preserve local edits and come with migration and rollback steps | Unsupported required capabilities are rejected | A full upgrade and rollback rehearsal |

[Acceptance](docs/acceptance.md) has the commands and evidence behind each row.

## Roadmap

- **0.1 · Adopt one part.** The generator, components and contracts are on npm as previews. Next, verify a real Figma duplicate, then run every starting point from a clean environment.
- **0.5 · Survive change.** Test against more existing systems. Cover a second theme, a stale CMS revision, an unavailable provider and a deprecated option. Add an extension guide for contributors.
- **1.0 · Make it dependable.** Freeze the public API, tokens and record schema. Publish compatibility commitments, migrations and rollback instructions, with evidence for all eight requirements.

Follow the [MVP tracker](https://github.com/gideonibemerejr/usoro/issues/22) and the [milestones through 1.0](https://github.com/gideonibemerejr/usoro/milestones).

New components come from documented use cases. The transaction review workflow in Storybook drove Dialog, Select and Combobox. Date selection and a data table are proposed next.

Autonomous publishing, runtime-generated interfaces and other UI frameworks are out of scope for now.

## Decisions that shape it

**The contract doesn't dictate prop names.** I was reading the schema and couldn't explain why `props` accepted any string when I'm used to being strict about what `variant` can be. A global list of names would force a team to rename `appearance` before they could use the tooling, which is the migration Usoro is supposed to spare them. So the shared format stays open, and each record is strict about its own component.

**A record can agree with itself and still be wrong.** While testing that decision I changed a mapping to a bad value and the resolver caught it. Then I changed the allowed list to match, and everything passed. The starter components are checked against their built TypeScript declarations. Checking an outside team's declarations is an open question, and until it's answered their maintainer has to review the record.

**Appearance never implies behavior.** Primary doesn't mean submit. The contract keeps visual emphasis and form behavior separate, even when that means returning a question.

**Writers and engineers own different facts.** Guidance can change through a CMS. Imports, props and versions can't. If the CMS is unavailable, the reviewed contract text still appears.

[ADR 0001](docs/decisions/0001-contract-vocabulary.md) has the full reasoning for the first two, with an experiment you can run.

## Documentation

The docs are part of the product, so each kind of knowledge has one home.

| Question | Where it's answered |
| --- | --- |
| What are we promising? | [Product contract](#the-product-contract) |
| Why is it built this way? | [Architecture](docs/architecture.md) and [decision records](docs/decisions/0001-contract-vocabulary.md) |
| What does this component accept? | [Component records](contracts/components), which generate the [references](docs/generated) |
| How do I do a specific task? | [Usage](docs/usage.md), [contracts](docs/contracts.md), [registry](docs/registry.md), [Figma](figma/START.md), [editorial](docs/editorial.md), [authoring](docs/authoring.md) |
| How do we know it works? | [Acceptance](docs/acceptance.md) and [release inventory](docs/release-inventory.md) |
| How does a change get in? | [Review](docs/review.md), [distribution](docs/distribution.md) and [agent instructions](AGENTS.md) |

The process behind them:

1. **Start with a question someone would actually ask.** ADR 0001 is titled "Who decides what a Button prop can be called?"
2. **Record the decision with its consequences.** Include what it doesn't solve and when to revisit it.
3. **Make the example runnable.** A reader should be able to test the claim.
4. **Generate anything that can drift.** Prop lists and mappings come from the records. CI regenerates them and checks for differences.
5. **Keep promises and evidence apart.** A plan, a parsed template or a skipped check doesn't count as verification.

## Work on Usoro

Use Node 24 and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm storybook
```

In Storybook, open **Components → Dialog → Transaction Review**. The first save fails on purpose, so you can see the note survive a retry.

| Path | Contents |
| --- | --- |
| [`packages/contracts`](packages/contracts) | Record schema, resolver and reference generator. Depends only on Zod. |
| [`packages/ui`](packages/ui) | Button, Checkbox, TextField, Dialog, Select and Combobox, built on React Aria, CVA and Tailwind |
| [`contracts`](contracts) | The reviewed records and their generated bundle |
| [`figma`](figma) | Starter plugin, Code Connect templates and offline handoff |
| [`scripts`](scripts) | Workspace generator, adoption, docs server and release tooling |

Before opening a PR, run `pnpm review:checks` and follow the [review guide](docs/review.md).

## Status and license

Usoro is an open-source preview. The packages are on npm under the `preview` tag, and their APIs can change between versions.

| Package | Install |
| --- | --- |
| [`create-usoro`](https://www.npmjs.com/package/create-usoro) | `npx create-usoro@preview studio` |
| [`@usoro/ui`](https://www.npmjs.com/package/@usoro/ui) | `npm install @usoro/ui@preview` |
| [`@usoro/contracts`](https://www.npmjs.com/package/@usoro/contracts) | `npm install @usoro/contracts@preview` |

The original code in this repository is available under the [MIT License](LICENSE). The hosted Figma starter file is not covered yet, and dependencies keep their own licenses.
