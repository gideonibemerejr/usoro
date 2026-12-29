# @usoro/ui

Accessible React components from [Usoro](https://github.com/gideonibemerejr/usoro), built on React Aria, CVA and Tailwind. This is a preview, so APIs can change between versions.

```sh
npm install @usoro/ui@preview
```

React 19 is required. Import the theme once, then import components from their own paths.

```tsx
import "@usoro/ui/theme.css"
import { Button } from "@usoro/ui/button"

export function Save() {
  return <Button variant="primary">Save</Button>
}
```

Available paths: `button`, `checkbox`, `text-field`, `dialog`, `select` and `combobox`.

Theme variables start with `--usoro-` and utilities use the `usoro:` prefix, so they stay out of the way of your own styles. See the [usage guide](https://github.com/gideonibemerejr/usoro/blob/main/docs/usage.md) and [authoring conventions](https://github.com/gideonibemerejr/usoro/blob/main/docs/authoring.md).

MIT
