# Publish local guidance

A writer can change usage copy, examples, cautions and related links. The reviewed contract supplies imports, props, mappings, tokens and the component version. The two readers at `/` and `/agent.json` use the same published guidance.

## Try a Button

Run from a generated docs workspace with Node 24. No install or account is needed for this server.

```sh
npm run docs:edit
```

For an existing library, point the editor at the reviewed single-component snapshot created by `adopt`. Run this instead of the command above.

```sh
npm run docs:edit -- --record button-preview/agent.json
```

1. Open the **private editor** link from your terminal. Select Button. Check the import and component version in the right panel.
2. Change **When to use it**. Try “Use the main action to save the profile.” Add an example or caution per line. Related links must be HTTPS URLs.
3. Choose **Preview**. Compare the private preview with **View docs** and **Agent JSON**. Those two links still show the previous copy. The preview shows guidance alongside the recorded design choices. Use Storybook for live interactions.
4. Choose **Publish locally**. Refresh both readers. Look for the same text and revision, with the original import and prop choices. A second edit requires a new preview.
5. Publish another change. Select **Revision 1** under **Start from**, preview and publish to restore the earlier text as revision 3. To restore the baseline text, select **Contract copy**.

Stop the process with Ctrl+C. Run `npm run docs` for a read-only view, passing the same `-- --record` argument if needed. Local changes survive restarts under `.usoro/guidance/` in the workspace. Keep that directory private, outside Git and any site uploads. These actions leave source records, the static contract bundle and previously generated offline files unchanged. Point local agents at the running server’s `/agent.json` for current guidance.

## Privacy and recovery

The server listens on 127.0.0.1. Keep the private terminal link to yourself. Reopen it after refreshing the editor. Each start creates a new key. Use a trusted local workspace and trusted records. This single-user tool has no hosted accounts, role management or team approvals.

Drafts live in the tab and temporary server memory. Closing or refreshing the tab loses edits. Only the last 32 preview tickets can be used, for up to 15 minutes each. A publish takes the exact previewed copy. If another tab publishes first or the source record changes, copy your edits, reopen the private link, compare against the latest version and preview again.

A new library version starts from its own contract copy. A missing publication returns `editorial.status = "missing"`. On a provider error or incompatible result the reader labels the guidance unavailable and retains the reviewed contract text. Check the local store before retrying. Each successful write adds a file using an atomic hard link on the same filesystem. Keep earlier revisions for recovery.

## Connect another CMS

The public boundary in [guidance.mjs](../scripts/guidance.mjs) is `await provider.readPublished({ id, sourceVersion, importPath, exportName, importKind })`. Named exports retain the original four-field key. For default exports, match and return `importKind: "default"` as well. The reader keeps guidance for those two imports separate. Return `{ status: "missing" }` or a published record like this fictional example.

```json
{
  "status": "published",
  "id": "button",
  "sourceVersion": "2.1.0",
  "importPath": "@example/controls",
  "exportName": "Button",
  "revision": 1,
  "purpose": "Use one main action in each form.",
  "examples": ["Save changes"],
  "cautions": ["Keep Cancel visually secondary."],
  "links": []
}
```

Pass the adapter as `provider` to `docsServer` in [serve-docs.mjs](../scripts/serve-docs.mjs) with editing disabled. Query a published-only source with an exact identity match. Return a positive integer revision, plain text and up to 20 entries per list. The server projects purpose into `guidance` and includes the revision and lists under `editorial`. API fields from the provider are ignored. Providers must keep credentials, draft text and internal notes out of published fields.

The included editor uses the local provider’s history and publish operations. A hosted CMS can use its own editing tools.

## Use Sanity Studio

Register the default export from [usoroGuidance.ts](../sanity/usoroGuidance.ts) in your Studio's schema types. Install Sanity only in that Studio. Keep one guidance document per component ID, source version, import path, export name and import style. Existing documents with no import style resolve to named exports. Use the same spelling as your contract. Supply a positive revision and increment it on every publication, including restores. Keep examples, cautions and links public-safe.

Run the reader with your project and dataset. Set SANITY_READ_TOKEN in the server environment only if the dataset requires a reader token. The local editor remains independent.

```sh
SANITY_PROJECT_ID=myproject SANITY_DATASET=production npm run docs:sanity
```

1. Preview changes in Studio. Save a draft and verify that both public readers still show the last published wording.
2. Publish and refresh the docs and /agent.json. Compare their revision and purpose. Change the guidance and publish another revision.
3. Restore the first wording through Studio history. Increment the revision before publishing again.
4. A missing match uses the contract copy. Ambiguous or unreachable data displays a notice and preserves contract facts. To switch back, stop the server and run npm run docs.

The hosted reader requests only published documents and has no mutation endpoint. Another CMS can implement readPublished using the same identity fields. Credentials, roles and history remain with the provider.
