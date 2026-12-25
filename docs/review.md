# Review a change or a release

Use Node 24, the pinned pnpm version and `pnpm install --frozen-lockfile`. Work from a clean checkout with the target branch available locally.

| Command | Result |
| --- | --- |
| `pnpm review:all` | Inventory every tracked path at HEAD and select all six critics for Usoro. |
| `pnpm review:plan origin/main` | Route changes since the merge base. Substitute the actual target ref for a stacked PR. |
| `pnpm review:checks` | Run lint, build, types, reference generation, Node tests, Code Connect parsing, Storybook build, Chromium workflows and axe. |
| `pnpm test:registry` | Separately install registry items into a disposable consumer. Requires network access and npm. |

The first two commands prepare a JSON plan. Give the plan to a reviewer following [the procedure](../.agents/skills/pre-pr-review/SKILL.md). For example, ask your coding agent to run the six-critic audit of HEAD and report evidence against R1–R8. The planner uses Git, makes no model calls and never certifies a change. CI runs repeatable checks. Human judgment remains necessary for intent, accessibility, visual review and design fidelity.

Set CHROME_PATH to the local Chrome or Chromium executable if different from /usr/bin/chromium. After checks, inspect `git status --short` for generated drift. For contract and registry changes also run `pnpm contracts`, `node scripts/handoff.mjs` and `pnpm registry`. For design or theme changes compare the installed default, generated palette and preview. See [the required checks and visual comparison](distribution.md).

## Standards

ESLint flat config enforces JavaScript and TypeScript recommendations, hook order and dependencies, Storybook rules and selected Airbnb-style rules including strict equality, const preference and duplicate imports. Use component subpaths. Keep formatting in Prettier. The legacy Airbnb preset targets ESLint 7 and 8. Do not force it into this ESLint 10 workspace.

Use the [Storybook CLI guidance](https://storybook.js.org/docs/ai/connect) for component and state discovery. The stories import compiled subpaths. If discovery cannot trace source changes, run the complete built index and check consuming patterns too. The axe scan checks initial renders inside the story root at 390px. Keyboard tests drive interactive states separately. Neither proves full accessibility or visual parity.

## Optional visual review

Usoro has one Storybook at the root and one UI package. Use one Chromatic project and the [separate workflow](../.github/workflows/chromatic.yml). It builds from the root with full Git history and submits storybook-static. Start with full snapshots because preview CSS, shared classes and compiled entries affect multiple stories. No TurboSnap exclusions or automatic acceptance.

1. Review costs and confirm the built stories are suitable to upload. Keep hosted checks disabled for a local-only project.
2. To opt in, link a Chromatic project, add CHROMATIC_PROJECT_TOKEN as a GitHub **Actions secret**, and set the repository variable USORO_CHROMATIC to true. Keep tokens out of PRs, logs and the repository.
3. Run Optional visual review on main to establish the first baseline. Run manually on trusted branches for comparisons and inspect differences before accepting changes. When enabled, pushes to main also run it. Fork PRs never trigger an upload. Disable by removing the variable.

A skipped job supplies no visual evidence. Record the reviewed build and commit. See [Chromatic for GitHub Actions](https://docs.chromatic.com/docs/github-actions/) and [Chromatic agent guidance](https://github.com/chromaui/chromatic-skills).
