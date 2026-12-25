# Usoro 0.0.7 · MVP acceptance

This preview keeps an existing team's library in place. For a quick demonstration, generate contracts and docs, adopt a Button with an existing import and compare the HTML and agent output. See [Bring one existing component](../README.md#bring-one-existing-component). The adapter preserves the package's version and import. Unknown design choices need a maintainer's decision.

## Run the checks

Use Node 24, the pinned pnpm version and CHROME_PATH pointing to Chrome. From a clean checkout run the following commands.

```sh
pnpm install --frozen-lockfile
pnpm review:all
pnpm review:checks
pnpm generate
git diff --exit-code
pnpm run preview
pnpm test:visual
pnpm release:pack
pnpm test:consumer
pnpm test:registry
```

| Gate | What the preview exercises | Remaining evidence |
| --- | --- | --- |
| R1 · Installation | The installed CLI generates a fresh workspace. A clean npm install builds the UI, Storybook and guidance site. A second install runs the quality layer alone. Scaffolding tests cover 31 layer selections, collisions and cleanup. | Public installation by registry name is on hold. Only selected combinations get a full dependency install. |
| R2 · Design | The plugin creates six local sets with text bindings. A simulated audit rejects missing states. Code Connect parses six fixture bindings plus a separate existing Button. | Verify a real duplicate, instance ownership, overrides and adopter names. Capture live Dev Mode evidence separately. |
| R3 · Theme | The clean consumer changes action to green. Browser checks compare computed UI and docs colors and check the plugin palette. | Compare actual Figma variables, modes and components with the same theme. |
| R4 · Quality | Type checks, keyboard and failure recovery, initial axe scans and two viewport captures per story. Compare PR images to the target commit. | Review changed images and interaction states. Hosted Chromatic remains optional. |
| R5 · Knowledge | Contract records drive the website, agent JSON and offline handoff. Tests check renamed values, unknown choices, design-only states and exact versions. | Check the selected release artifacts before tagging. Manually verify external APIs outside the fixtures. |
| R6 · Editorial | Browser tests cover local preview, draft isolation, publication, revision and restore. The same HTTP readers compare Sanity and local guidance. | Review permissions and Studio workflow for each deployment. |
| R7 · Portability | Five paths below. Each supports incremental adoption. | Record live design evidence for the first, second and third paths. |
| R8 · Maintenance | Packaged previews include versions and integrity. The reader tests optional fields and rejects unsupported required capabilities. | Before 1.0 rehearse upgrade, local edits, deprecation and rollback. |

## Five independent paths

1. **Fresh system.** Use the installed generator, run npm install and npm run verify, start npm run docs and compare with the duplicate. Install hosted integrations only when needed.
2. **Figma only.** Use the [free guide](../figma/START.md) without npm. Change the theme, insert an instance, edit a text override and switch variants. Confirm Go to main component stays in the copy. Try a supported choice and an unknown one offline.
3. **Existing Figma.** Install the UI independently. Use the [single Button mapping](../figma/existing-button.example.json) with the team's actual names. Compare parsed output with local properties. Label ambiguous values for review.
4. **Existing UI.** Use the contracts-only registry item or generate contracts and docs. [Verify an existing Button](contracts.md#verify-an-existing-button) with the consuming app's TypeScript configuration. Before installing Usoro UI, the registry test exercises a named TypeScript export and compiles all four mapped combinations for a default-exported CVA component. Record the real app's version, tested cases and unresolved choices separately.
5. **Existing CMS.** Keep the same records and swap the reader. Follow [editorial verification](editorial.md). The live test reads a public, fictional fixture. It never writes CMS content.

```sh
USORO_LIVE_SANITY=1 SANITY_PROJECT_ID=thecnyy2 SANITY_DATASET=acceptance pnpm test:sanity
```

For a Figma check, record the copy URL privately, the tested revision, mapping results, override behavior, theme differences and tester. Keep local IDs and reports out of Git. A parser test or screenshot alone cannot close the design gates.
