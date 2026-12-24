---
title: Bring your system
---

Start with one component whose existing API differs from the Figma property names. Keep its public import exactly as consumers use it.

## Describe the API

Open `examples/catalog.mjs` and copy the custom record. Change its export name, source version, tokens and supported values to match the installed package. The catalog is maintained by hand.

## Translate only known choices

Map each visual property to a supported prop and value. Put illustrative states like Hover in designOnly. Leave unresolved mappings out and ask the maintainer for guidance.

{% lab name="adapter" /%}

## Verify the result

Run `pnpm docs:prepare` from the workspace root. Inspect the JSON and Markdown in `docs/generated`. Check the snippet against a real consumer before adopting the mapping. The contracts package can run without the UI library or a CMS.
