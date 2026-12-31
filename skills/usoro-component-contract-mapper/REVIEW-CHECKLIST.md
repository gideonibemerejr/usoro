# Validation and review checklist

## Evidence and unresolved requests

- [ ] The record covers one component and names every inspected source and version; generated artifacts are labeled.
- [ ] Every mapped design choice has a mapping evidence ledger entry keyed by `mappings.<property>.values.<designValue>`, with source path/version and pinpoint.
- [ ] `id`, `sourceVersion`, `importPath`, `exportName`, props, values, and token names are supported by cited evidence.
- [ ] No placeholder ID or reconstructed source/output appears in the contract.
- [ ] Every unresolved choice, conflict, or missing required field remains visible in the separate review report, including choices omitted from mappings.
- [ ] No live Figma inspection, implementation verification, or adoption is claimed without separate evidence.

## Contract and mappings

- [ ] Fields and constraints match the version-pinned canonical schema; parsing is not mistaken for evidence or semantic validation.
- [ ] Unknown keys are not claimed to be rejected: the canonical schema is loose.
- [ ] `requiredCapabilities` contains only supported capabilities and is included when consumers need the contract's enum-map capability; omission defaults to `[]`.
- [ ] Boolean props use string values `"true"` / `"false"` in `props` and mappings, with evidenced boolean semantics in `booleanProps`.
- [ ] Every mapping is explicit and evidenced; its target prop exists in `props` and each mapped value is among that prop's evidenced values.
- [ ] No design property appears in both `mappings` and `designOnly`; mapping resolution takes precedence if overlap occurs.
- [ ] `designOnly` contains only properties explicitly documented as design-only. Unsupported or unknown choices are not placed there as a fallback.
- [ ] No prop, value, token, default, alias, or behavior was invented. Guidance contains only evidence-backed constraints.

## Validation phases and examples

- [ ] Drafting, schema parsing, per-choice resolving, and reference generation are treated as separate activities.
- [ ] Validation uses the exact pinned, already-built canonical `@usoro/contracts` package; no duplicate resolver is used.
- [ ] Default imports declare both `importKind: "default"` and the `default-import` capability; other import kinds omit that capability.
- [ ] Text bindings, review choices, and mapping conflicts are checked with `reference`, not only schema parsing.
- [ ] The positive synthetic example cites its synthetic source and resolves to the expected `mapped` prop/value.
- [ ] The negative example parses, omits an unresolved requested choice, and resolves that request to `review`.
- [ ] Reference generation is attempted separately; it may fail on inconsistent mappings and does not establish evidence.
- [ ] Resolver output is not treated as a substitute for the review report.
