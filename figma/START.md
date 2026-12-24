# Start with free Figma

Open the [editable starter](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95) in your Figma account. Work on a duplicate in your drafts. If duplication is unavailable, ask the owner for copy access. Leave the original unchanged.

## Designers

1. Stay in one file. Keep the local sets together and place your working frames beside them. No shared library or second mode is required.
2. On the copy, insert an instance of the local Button. Set Variant to Primary and Size to Medium. Change its label. Verify that Go to main component stays inside your copy.
3. Change one local color variable or style. Confirm that linked instances update, then undo. Repeat the local link check for Checkbox and TextField. Create any extra examples in a separate section.
4. Record the copy URL, set names, property choices and any difference from the reference. Avoid sharing private file links publicly.

## Handoff without Dev Mode

Download [handoff.html](./handoff.html) using GitHub's Download raw file control or open your local copy in a browser. No server, package installation, credentials or plugin is needed. The page is an offline snapshot. It cannot inspect files or confirm live synchronization.

- Compare one choice at a time. Button Primary should map to variant="primary". Checkbox Selected False should map to isSelected={false}.
- Use Other when a choice is missing. Ask the maintainer to confirm any renamed property or prop. Keep Hover and Focus in the interaction checks.
- For TextField Invalid, obtain a real validation message from the form. Do not invent one.
- Check label text separately. The starter uses children on Button and Checkbox and label on TextField.

## Optional engineering checks

After changing starter contracts, regenerate the bundle and run `node scripts/handoff.mjs` from the repository or a generated workspace with both contracts and Figma. Review any custom text bindings or validation rules before sharing. The Figma-only workspace carries a fixed snapshot.

If you need local Code Connect parsing, install the workspace dependencies and run the documented figma:parse script. Replace original URLs and imports before publishing. A successful parse does not verify a duplicate, a published library or live Dev Mode snippets.

## Add Dialog, Select and Combobox locally

1. In Figma Desktop, open a duplicate of the starter on the page with Button, Checkbox and TextField.
2. In Plugins → Development → Import plugin from manifest, choose [manifest.json](./manifest.json). Keep [code.js](./code.js) beside it.
3. Run **Usoro Starter → Add transaction sets here**. The other menu command creates a separate Button page. The transaction command adds missing sets to the right of existing content. It skips exact set names on this page and reuses matching colors in a local Usoro collection.
4. Insert an instance of each new set. Switch Medium to Small. Edit Title on Dialog and Label on both fields. Verify the text survives switching variants. Outside dismiss maps to isDismissable on Dialog. Disabled maps to isDisabled on both fields.
5. Compare the results against handoff.html. Check keyboard behavior and search recovery in Storybook. Option values and dialog contents are examples. The plugin does not publish or bind Code Connect.

Run the command again on the same page to check that it skips all three sets. If you see a partial result, undo the plugin action before retrying. Existing sets are never repaired or overwritten.
