# Install a component

Use an existing React 19 TypeScript app with Tailwind CSS 4, a configured shadcn components.json and a CSS build that processes Tailwind imports. This preview uses shadcn 4.24.1. The UI package remains at 0.0.5 because this change only adds distribution.

Merge this entry into the registries object in components.json. Keep the existing aliases and any other registries.

```json
{
  "registries": {
    "@usoro": "https://raw.githubusercontent.com/gideonibemerejr/usoro/main/r/{name}.json"
  }
}
```

For reproducible installs replace `main` with a reviewed Git commit SHA. Choose any combination of components.

```sh
npx shadcn@4.24.1 add @usoro/button
npx shadcn@4.24.1 add @usoro/checkbox @usoro/text-field
```

The CLI copies each component under your UI alias in an `usoro` folder. It installs React Aria, clsx and tailwind-merge. Button also brings CVA and its typed variant definitions. The shared core includes the class helper and theme. Your existing Button and cn helper keep their paths.

With the default aliases, import the theme once in your app entry point and use Button like this.

```tsx
import "@/components/ui/usoro/theme.css"
import { Button } from "@/components/ui/usoro/button/button"

export function Save() {
  return <Button variant="primary" size="sm" type="submit">Save</Button>
}
```

Keep the theme as a separate CSS entry so its `gj:` prefix stays local to that compilation. It omits Preflight. Add an `@source` path in that stylesheet for any extra prefixed utilities used outside the supplied files. Review changes before overwriting edited copies during updates.

## Maintain the registry

Run `pnpm registry` after editing UI sources or dependencies. Commit registry.json and r/*.json together. The regular tests check for stale output. The CLI reads the generated item files directly.

Run `pnpm test:registry` on macOS or Linux with npm and network access. It serves the local items on loopback, installs Button in a temporary project, adds Checkbox and TextField, and checks TypeScript and Tailwind after each install. The fixture is removed on exit.
