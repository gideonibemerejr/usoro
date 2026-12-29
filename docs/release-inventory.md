# Usoro release inventory

[Preview acceptance and evidence](acceptance.md) · [Distribution and controls](distribution.md) · Target MVP 0.1.0

The repository preview is 0.0.7. UI source is 0.0.7, the contracts workspace package is 0.0.3, and the starter records use schema 1.0.0. These numbers describe different artifacts. The workspace manifests stay private, and the packed versions are on npm under the `preview` tag. No verified Figma duplicate is implied.

## What each layer owns

- The editable Figma sets own the design choices and display names. The [Code Connect templates](../figma) describe the intended translation. Check a duplicate in Dev Mode before claiming parity.
- [UI source](../packages/ui/src) owns exports, prop types and runtime behavior. Button and Dialog CVA recipes own their visual defaults. The theme owns token values. Storybook demonstrates expected states.
- [Component records](../contracts/components) own reviewed translations and guidance. The [manifest](../contracts/manifest.json), schema, bundle, references and registry payloads are derived. Resolve disagreements with the component maintainer before publishing.

## Starter components

Each ID is also the suffix of its `@usoro/ui/` import. Hover and Focus are design-only in the starter records. Keep keyboard focus visible. Never persist interaction states as variant props.

| ID and original set | Design choices and code | Runtime inputs and review cases | States to verify |
| --- | --- | --- | --- |
| [button](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=2-19) · Button | Variant Primary / Secondary → variant primary / secondary. Size Small / Medium → size sm / md. Label → children. | Defaults primary, md, type button. Choose submit or reset only for explicit form behavior. | Both variants at both sizes, hover, keyboard focus, disabled |
| [checkbox](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=6-62) · Checkbox | Selected → isSelected. Disabled → isDisabled. Both are booleans. Label → children. | A controlled checkbox needs live state and onChange. The template setter is an example. | Selected and unselected, enabled and disabled, hover, keyboard focus, Space |
| dialog · Dialog (proposed Figma set) | Size Small / Medium → size sm / md. Outside dismiss → isDismissable. Title → title. | Pass a React Aria trigger and children. Pair isOpen with onOpenChange when controlled. No live Figma set or Code Connect binding yet. | Tab and Shift+Tab containment, Escape, Close, outside dismissal, focus return, retry and read-only mode |
| select · Select (proposed Figma set) | Size Small / Medium → sm / md. Disabled → isDisabled. | Supply label and items. Control selection with value and onChange. | Arrow navigation, unavailable options, Escape, disabled field |
| combobox · Combobox (proposed Figma set) | Size Small / Medium → sm / md. Disabled → isDisabled. | Keep inputValue separate from the selected ID. Use external filtering for remote results. | Empty results, keyboard selection, loading, stale results, retry |
| [text-field](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=6-36) · TextField | State Default / Disabled → isDisabled false / true. Label → label. | Invalid needs a real error string. Code Connect references validationMessage. The enum adapter returns review for Invalid. Preserve value and obtain the message. | Default, disabled, description, invalid, hover, keyboard focus |

The enum adapter does not translate arbitrary label text. Label is a separate string binding in each template. These checks describe expected behavior, not a record of completed visual tests.

### Tokens

The [theme](../packages/ui/src/theme.css) defines action, on-action, surface, ink, muted, outline and error. The generated CSS uses the `--usoro-color-` prefix. Button uses action, on-action and surface. Checkbox also uses ink and outline. TextField uses action, surface, ink, muted, outline and error. Dialog uses ink, surface, muted and action. The token coverage test compares these records with static theme utilities in the starter components. Compare the compiled styles, Storybook, docs and the Figma modes before closing R3.

## Minimum inputs and evidence

| Path | Inputs | Evidence still needed |
| --- | --- | --- |
| Start fresh | Workspace name, destination, selected layers, Figma copy | Clean scaffold, local docs and Storybook without credentials, rerun and interrupted setup preserving user edits |
| Figma alone | Editable duplicate and intended theme | Verify links, naming, modes and extension without npm |
| Existing Figma | Component URLs, local names, values and code imports | Review proposed bindings, flag ambiguity, verify snippets on the adopter’s file |
| Existing UI | Actual source version, export, import, allowed props, states, tokens, mappings and guidance | Compare generated references to an installed external API. Keep example catalogs separate. |
| Existing CMS | Provider, component IDs, approved revision and local fallback | Compare local and Sanity output, private drafts, unavailable provider and rollback |

### Adapter compatibility

Record the source version separately from the schema version. The component reader accepts 1.x.y records and the enum-map and default-import capabilities. [Check the export style](contracts.md#verify-an-existing-button) against the installed module. Preserve unknown optional fields on the record. Reject unsupported major versions or required capabilities. Request review for unsupported choices. Check actual imports, values and version before generation. Version support for Figma rebinding and CMS providers remains undecided.

## Release checks

| Requirement | Acceptance evidence |
| --- | --- |
| R1 Installation | Generate a named workspace and run it in a clean directory. Registry installation alone covers a subset. |
| R2 Design parity | Rebind a duplicate and an existing file. Check each choice, design-only state and unresolved input. |
| R3 Customization | Compare a second theme across code, docs, stories and Figma. |
| R4 Quality | Verify accessible names, keyboard behavior, visual baselines and interaction checks for each component. |
| R5 Knowledge | Compare website and agent facts against the same installed release. Exercise an unsupported choice. |
| R6 Editorial access | Preview, publish, revise and revert guidance without code. Verify draft isolation. |
| R7 Portability | Record all five setup paths for MVP. Expand compatibility and recovery cases in beta. |
| R8 Maintenance | Exercise upgrade and rollback with a deprecated option and local edits before 1.0. |

Run `pnpm test`, `pnpm contracts`, `pnpm registry` and inspect generated diffs. Run `pnpm test:registry` for clean consumer installs, `pnpm figma:parse` for local parsing and `pnpm build:storybook` followed by `pnpm test:browser` for browser interactions. Record skipped checks and hosted prerequisites separately.

Before public distribution, settle asset permissions and hosting. The `usoro` organization on npm owns the `@usoro` scope. Original code uses the [MIT License](../LICENSE). Keep separately licensed documentation templates outside the reusable starter. A public repository alone does not settle redistribution rights.
