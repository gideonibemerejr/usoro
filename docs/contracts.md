# Adapt your existing components

The Button in button.example.json is fictional. Never import @example/controls in production. Copy the example to button.json and fill in the installed package version, import path, export name, allowed prop values, tokens and design choices from your own library. Keep one reviewed JSON record per component.

## Instructions for maintainers and agents

1. Read the reviewed JSON for this component. Check sourceVersion against the installed library. If the version differs, the record is missing, or validation fails, ask the maintainer for review.
2. Use reference(record) from component.ts to validate all mappings and obtain matching Markdown and agent JSON. Check the declared props against your actual code. Validation alone cannot verify your library.
3. Call resolve(record, property, value) for each choice. Apply mapped enum results. For text-binding results pass the supplied text to the explicit prop as text. Skip design-only states like Focus. For review results, stop and ask the maintainer about that choice. Never infer submit behavior from visual emphasis.
4. In the example, Variant = Primary maps to appearance="brand". A team with a native-only Button should remove this mapping and leave the choice for review.

Link this guide and your reviewed records from your project's agent instructions. Installation does not automatically configure an agent.

## Verify an existing Button

A module can export a named style recipe and a default component. Check the actual component export first. The name of the recipe tells you nothing about how to import the Button.

| Component source | Contract | Generated import |
| --- | --- | --- |
| `export function Button` | Omit `importKind` or use `"named"` | `import { Button } from "@/ui/action"` |
| `export default Action` | Set `importKind` to `"default"` and include `"default-import"` in `requiredCapabilities` | `import Button from "@/ui/action"` |

For a default export, `exportName` is the local name to use in JSX. The capability makes older contract readers reject the record before they can produce the wrong import. Supply both fields together. A named record needs neither. Use `reference(record).importStatement` when composing a snippet. An index entry points to the full record, where callers must check required capabilities before generating code.

1. In a generated contracts and docs workspace, start from `docs/button.default.json`. For a registry-only install, edit a copy of `button.example.json`. Record the source version, the exact path including case, the local name, and only the options supported by your component.
2. Map each design choice explicitly. In the default example, Primary maps to `variant="default"` and Medium maps to `size="default"`. These are project decisions. CVA does not prescribe them.
3. Generate a fresh preview. Compare the import, props and version across the page, offline handoff, Markdown and agent record. Verify that Success asks for review. Leave native form behavior independent.
4. Paste the reviewed import and JSX into a scratch file **inside the consuming app**. Run its TypeScript check so the actual alias and props resolve. Render the Button and try its disabled and keyboard states. If the import or a prop fails, correct the record and regenerate. Keep the team's source intact.

When an app changes its export style, update the source version and review the corresponding guidance. A default export requires a compatible reader. Keep the last known compatible contract and reader together for rollback.

## Document choices that require judgment

Use `textBindings` only for verified free-text inputs. An absent binding leaves a label unresolved. Use `reviewChoices` for known requests that need a human decision. For example, a Button that exposes a native type and accepts a label through children can declare the following fields.

```json
{
  "textBindings": { "Label": "children" },
  "reviewChoices": [
    { "property": "Variant", "value": "Primary", "reason": "Ask how to express emphasis. Never infer submit." }
  ]
}
```

A choice cannot be both mapped and marked for review. The reference generator rejects that conflict. Human-readable outputs and the agent record retain the reason. Readers that only understand enum mappings should leave new text and unsupported choices for review. Consumers with exhaustive status switches should handle `text-binding` before adopting this reader.

## Publish a local index

From the project root, save the adapted record as `contracts/components/button.json`. Use a unique kebab-case filename matching the id for each component. Keep examples outside that directory. Run the installed generator on Node 24, adjusting the lib path for your alias.

```sh
node lib/usoro/generate.mjs
```

The generator validates all records before writing any output. Commit the generated schema, manifest and bundle alongside your source records. Point agents to `contracts/manifest.json` and resolve each path relative to the manifest. Consumers that prefer one request can load `contracts/contracts.json`, keyed by component id. Regenerate after changing or removing a record.
