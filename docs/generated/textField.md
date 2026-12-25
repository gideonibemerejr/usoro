# TextField · 0.0.7

Supply label. Invalid needs an explicit error string from validation. Ask for the message if missing. Keep the current value.

`import { TextField } from "@gideonjr/ui/text-field"`

- State = Default → isDisabled={false}
- State = Disabled → isDisabled={true}

- State = Invalid → Review required. Ask for the form’s validation message before setting error. Preserve the input value.

- Label → text in label

Design only · Hover, Focus

Tokens · --gj-color-action, --gj-color-surface, --gj-color-ink, --gj-color-muted, --gj-color-outline, --gj-color-error
