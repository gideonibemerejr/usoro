# Adapt your existing components

The Button in button.example.json is fictional. Never import @example/controls in production. Copy the example to button.json and fill in the installed package version, import path, export name, allowed prop values, tokens and design choices from your own library. Keep one reviewed JSON record per component.

## Instructions for maintainers and agents

1. Read the reviewed JSON for this component. Check sourceVersion against the installed library. If the version differs, the record is missing, or validation fails, ask the maintainer for review.
2. Use reference(record) from component.ts to validate all mappings and obtain matching Markdown and agent JSON. Check the declared props against your actual code. Validation alone cannot verify your library.
3. Call resolve(record, property, value) for each choice. Apply only mapped results. Skip design-only states like Focus. For review results, stop and ask the maintainer about that choice. Never infer submit behavior from visual emphasis.
4. In the example, Variant = Primary maps to appearance="brand". A team with a native-only Button should remove this mapping and leave the choice for review.

Link this guide and your reviewed records from your project's agent instructions. Installation does not automatically configure an agent.
