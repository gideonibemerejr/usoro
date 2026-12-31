---
name: usoro-component-contract-mapper
description: Record evidence-backed mappings from one component's design choices to its existing public API.
---

# Usoro Component Contract Mapper

Create a proposed contract record for one component. A contract describes supported mappings; it is not implementation code, evidence of adoption, or proof of live design-tool behavior.

## Evidence boundary

- Use only files or documentation supplied or explicitly named for the task.
- Record the exact sources and versions inspected. Mark generated artifacts as generated.
- Preserve the evidenced component ID, source version, import path, export name, prop names, token names, and conventions exactly.
- Do not infer API support from screenshots, visual similarity, naming similarity, generated guides, or assumptions.
- Do not claim live Figma verification unless it was separately performed and evidenced.

## Authoring rules

1. Populate `id`, `sourceVersion`, `importPath`, and `exportName` only from evidence. All are required nonempty strings. If one is unavailable, do not invent or use a placeholder value; leave the contract unissued and report the missing evidence in review notes.
2. Record only evidenced props and supported values. Include token names only when explicitly evidenced. Add a prop to `booleanProps` only when boolean semantics are established.
3. Add an entry to `mappings` only when the design choice, target prop, and target value are explicitly supported by evidence. The target prop must be in `props`, and the target value must be among that prop's recorded values.
4. Put a design property in `designOnly` only when the evidence explicitly documents that property as design-only. Do not use `designOnly` as a catch-all for unknown or unsupported requested choices.
5. Preserve every unresolved requested choice, evidence conflict, or missing field in the separate review report. Do not omit it, guess a mapping, or imply the contract is adopted or adoption-ready.
6. Write concise guidance using only evidenced constraints. Distinguish documentation from facts verified directly in implementation.

## Review and validation

Use `contract-template.json` for the exact record shape, `examples/enum-map-valid.json` as a minimal positive example, and `examples/enum-map-negative.json` as a negative resolver example. Apply `REVIEW-CHECKLIST.md` before handing off the proposal. Validate the record with the consumer's actual component schema/resolver when available. Structural validation alone does not establish evidence or adoption.

## Contract shape

The schema requires `schemaVersion` matching `1.x.y`, `id`, `sourceVersion`, `importPath`, `exportName`, `props`, `tokens`, `guidance`, `designOnly`, and `mappings`. `requiredCapabilities` is optional (defaults to an empty array) and accepts `enum-map` and `default-import`; `booleanProps`, `importKind`, `textBindings`, and `reviewChoices` are optional. A default import requires both `importKind: "default"` and the `default-import` capability; named imports must not declare that capability. Each mapping is keyed by a design property and has `{ "prop": "existingProp", "values": { "designValue": "existingPropValue" } }`. Resolution checks mappings first; without a mapping it returns `text-binding` for a declared text binding, then `design-only` for a declared design-only property, otherwise `review`. A mapped result requires the design value in the mapping, the target prop/value in `props`, and (for boolean props) a target value of the string `"true"` or `"false"`.

### Authoritative schema reference

The canonical field definitions are `packages/contracts/src/component.ts` in the exact `@usoro/contracts` version named by the consumer. Its `component` Zod schema is authoritative. In this repository that package is version `0.0.3` (`packages/contracts/package.json`). The schema accepts unknown object keys because it uses `z.looseObject`; do not claim that extra keys are rejected.

| Field | Schema constraint |
|---|---|
| `schemaVersion` | string matching `1.<digits>.<digits>` |
| `requiredCapabilities` | optional/default `[]`; array of literals `enum-map` or `default-import` |
| `id`, `sourceVersion`, `importPath`, `exportName`, `guidance` | nonempty strings |
| `importKind` | optional `named` or `default`; `default` requires `default-import`, and that capability requires `importKind: "default"` |
| `booleanProps` | optional array of nonempty strings |
| `props` | record of nonempty prop names to nonempty arrays of nonempty strings |
| `textBindings` | optional record of nonempty design-property and prop strings |
| `reviewChoices` | optional array of `{property, value, reason}` loose objects with nonempty strings |
| `tokens`, `designOnly` | arrays of strings |
| `mappings` | record of design-property strings to loose objects `{prop: nonempty string, values: record<string,string>}` |

Schema parsing checks shape and the default-import cross-field rule, but not evidence, mapping targets, `textBindings` conflicts, review-choice consistency, or `booleanProps` membership. Unknown keys are accepted at all `z.looseObject` levels. `resolve` gives a mapping precedence over `textBindings` and `designOnly`: if a property overlaps, the mapping is evaluated. A mapped target must exist in `props`, and its value must be listed there. For a target listed in `booleanProps`, only the strings `"true"` and `"false"` can resolve as mapped. `reference` rejects text bindings that overlap mappings or design-only properties, mappings that overlap design-only properties, and review choices that overlap design-only properties, duplicate another review choice, or resolve to anything other than `review`. Keep unresolved design choices in the review report: `review` is runtime output, not documentation.

For boolean props, encode mapped values as the strings `"true"` and `"false"` in both `props` and `mappings.values`; `resolve` returns a string. `booleanProps` marks formatting for generated reference output, which prints those values in braces. Add `requiredCapabilities: ["enum-map"]` when consumers must advertise/support enum mappings. For a default import, include both `importKind: "default"` and `requiredCapabilities: ["default-import"]` (alongside `enum-map` when needed). These capabilities are not mandatory unless the record uses the corresponding behavior.

### Evidence citations and examples

Put mapping-level citations in the mapping key's `values` using source references in the value notation only when the target API value remains exact; instead, use `guidance` for cited source references and keep an adjacent mapping evidence ledger in the review report, keyed by `mappings.<property>.values.<designValue>`. Each ledger row names source path/version and a pinpoint (line, section, or page). Do not add citation keys to the contract mapping shape.

The positive example is synthetic and explicitly cites its synthetic evidence in guidance. The negative example demonstrates an unresolved requested value omitted from mappings, with the omission recorded in guidance; it should parse and resolve to `review` for that request.

### Validation procedure and phases

Keep four activities distinct: drafting writes the evidence-backed proposal; parsing checks schema shape; resolving checks one design property/value against the parsed record; reference generation renders all mapped rows and can fail if any mapping is inconsistent. None establishes source evidence.

To validate against the canonical implementation, use Node and the exact pinned `@usoro/contracts` package built/available in the consumer environment (this repository's package is `0.0.3`; the workspace export points at `dist/component.mjs`, so a prebuilt package is a prerequisite). Then import `component`, `resolve`, and `reference` from `@usoro/contracts/component`; call `component.parse(record)`, call `resolve(record, property, value)` for each mapped, text-bound, design-only, and unresolved request, and call `reference(record)`. Do not create a parallel resolver. This procedure is documented, not executed in an environment without the pinned built package.

Known library hardening issue (record separately; do not change Usoro here): schema parsing accepts mapping/`designOnly` overlap and mappings whose target prop/value is absent; `reference` catches the latter only when generating output. Evidence cannot be checked by the library.
