# ADR 0001 · Who decides what a Button prop can be called?

Accepted · 2026-12-24

## Context

A designer chooses `Variant = Primary` in Figma. What should a developer or an agent put in JSX? That depends on which Button the application imports.

| Button | Supported choices in the record | Result for Primary |
| --- | --- | --- |
| Example team · `@example/controls` | `appearance` accepts `brand` or `quiet` | `appearance="brand"` |
| Usoro · `@gideonjr/ui/button` | `variant` accepts `primary` or `secondary` | `variant="primary"` |
| Native-only example · `@acme/ui/button` | `type` accepts `button`, `reset` or `submit` | Ask the maintainer how to express emphasis. |

The [two example libraries](../../examples/catalog.mjs) are fictional. The third row matters because guessing `type="submit"` from a visual choice could submit a form.

## Decision

The component author owns the public API. A reviewed record for a specific component version lists the choices and maps design terms to code. Here is the relevant part of the [shared schema](../../packages/contracts/src/component.ts) in isolation.

```ts
const text = z.string().min(1);
const props = z.record(text, z.array(text).min(1));
```

Each prop name is a nonempty string. Each listed prop has at least one nonempty string choice. These strings describe the choices in JSON. React still gets the prop types declared by the component, including booleans where applicable.

A global enum of starter names would force an existing team to rename `appearance` or wait for Usoro to change. Accepting every string as a valid mapping would let a typo reach both the docs and the agent. We keep the shared format open and check each translation against its own record.

## Where a mistake gets caught

Change only the example team's mapping for Primary from `brand` to `primary`. Leave its allowed choices at `["brand", "quiet"]`.

1. `component.parse()` accepts the record. The new value is a nonempty string.
2. `resolve()` returns `review`. The target prop exists, but `primary` is absent from its list.
3. `reference()` rejects the broken mapping before returning Markdown or agent JSON. A maintainer can instead leave a choice unmapped and document the reason in `reviewChoices`, as the native-only example does.

Try it from the repository root after `pnpm build`. The experiment changes an in-memory copy.

```sh
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { custom } from "./examples/catalog.mjs";
import { component, resolve, reference } from "@gideonjr/contracts/component";

const record = structuredClone(custom);
record.mappings.Variant.values.Primary = "primary";
component.parse(record);
assert.equal(resolve(record, "Variant", "Primary").status, "review");
assert.throws(() => reference(record), /review/);
JS
```

## Consequences

If someone changes both the mapping and the allowed list to the same wrong value, the record can agree with itself and still disagree with the installed library. The [starter parity test](../../tests/api-parity.test.mjs) compares declared choices with built TypeScript declarations. For an existing library, [check the installed version and public API](../contracts.md) with its maintainer before relying on the record.

Revisit automated checks for external libraries when an adopter can supply their versioned declarations. Keep that check optional so a team can still use the contract independently.
