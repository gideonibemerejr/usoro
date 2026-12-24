---
title: Agent contracts
---

Each component page uses the same JSON record as the downloadable agent reference.

## Read the installed version

Check sourceVersion against the package in use. Read importPath and exportName before generating an example. Use booleanProps to distinguish boolean values from strings.

## Handle a gap

If a requested value is absent, identify the missing choice, the observed API and the package version. Ask a maintainer to resolve the gap. Never guess a prop from a screenshot.

## Change the guidance

Edit guidance in `examples/catalog.mjs`. Run `pnpm docs:prepare` and confirm that both the human and machine references changed. The current preview uses local files. Hosted editing is still planned.
