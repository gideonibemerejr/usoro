# Working on this system

Read `usoro.json` and the release inventory. Keep the public import path, component names, version and semantics of an existing library. Only edit the selected layers. Leave local data, tokens for hosted services and unpublished guidance out of commits.

When contracts are present, read the reviewed component record and compare its version with the installed package. Ask the maintainer about unsupported choices and ambiguous Figma names. Keep runtime state and form behavior separate from visual styling. Run `npm run contracts` when source records change.

Before a PR run `npm run verify`. Use `npm run review:plan -- BASE` from a clean checkout with the target branch fetched. Inspect the actual diff and record intent, correctness, security, conventions, complexity and React behavior where applicable. The plan lists scope only. Record the evidence, exceptions and recovery path in your PR.
