# Architecture decisions · 0.0.3

1. Start with the consumer. Preserve existing imports, token names and props, including root imports. UI and contracts have independent dependency graphs. The adapters currently use explicit catalog records.
2. Build with pnpm, Turbo and tsdown. Expose ESM subpaths with matching declarations. Keep Button client-side and the contract runtime independent of React. The starter has no global barrel. CommonJS is outside this preview.
3. Use React Aria for interaction, CVA for typed visual choices and prefixed Tailwind utilities for styling. Keep reset styles out of consuming apps. The designer owns visual intent, engineering owns supported props and a reviewer owns usage guidance.
4. Keep schema and package versions separate. Schema 1.x accepts new optional fields at the record level. Reject unknown required capabilities and incompatible majors. Validate each mapped value against the catalog. Keep unsupported requests visible for review.
5. Next, compare actual Figma instances to the published API. Use Storybook keyboard checks and visual comparisons with the installed API. Do not infer visual equivalence from a matching name.

## 0.0.3 · Product identity

Usoro is the name of the project. Packages use the `@usoro` scope, and the generator is `create-usoro`. The scope matches the shadcn registry name, so both install paths read the same. CSS variables start with `--usoro-` and Tailwind utilities use the `usoro:` prefix. The UI palette now feeds Storybook, docs and the Figma plugin. Apply it explicitly in a duplicate.

## Decision records

- [ADR 0001 · Who decides what a Button prop can be called?](decisions/0001-contract-vocabulary.md) — Why the shared schema accepts strings and each component record lists its own allowed values.
