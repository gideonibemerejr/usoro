# Dialog · 0.0.7

Use a React Aria compatible trigger, a visible title and children. Pair isOpen with onOpenChange for controlled use. Escape and Close dismiss. Outside dismissal defaults to false. Preserve edits after failure. Figma bindings are proposed.

`import { Dialog } from "@usoro/ui/dialog"`

- Size = Small → size="sm"
- Size = Medium → size="md"
- Outside dismiss = True → isDismissable={true}
- Outside dismiss = False → isDismissable={false}

- Title → text in title

Design only · Hover, Focus

Tokens · --usoro-color-surface, --usoro-color-ink, --usoro-color-muted, --usoro-color-action
