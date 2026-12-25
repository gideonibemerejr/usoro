# Release inventory

Check the selected layers and component versions in `usoro.json`. Run `npm install` on Node 24 and commit the lockfile. Use `npm run verify` with CHROME_PATH set to Chrome for UI checks.

1. Start from an empty directory. Exercise your existing API or fresh installation and confirm local edits survive.
2. On a Figma duplicate, check instance ownership, remapped imports, supported choices and unresolved states. Keep live validation separate from local parsing.
3. Change a semantic color, regenerate the plugin with `npm run theme` where present and check the UI, docs and a duplicate.
4. Review visual differences, keyboard and screen-reader behavior alongside automated tests.
5. Compare the published docs and agent export with the installed version. Check unknown choices.
6. Verify editorial isolation, publish, change, revert and provider failure.
7. Check that no unselected runtime is required. Record the names and versions a consumer can keep.
8. Record migrations, deprecations, rollback instructions and license coverage. Attach evidence for every selected layer.

Use the quality layer alone in a new directory to adopt the workflow and review planner. Copy chosen files into an existing repository only after reviewing conflicts. Adapt the npm scripts and workspace test to the project's own build, inventory and tests. Keep the existing package manager and public imports.
