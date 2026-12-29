# Install a component

Use an existing React 19 TypeScript app with Tailwind CSS 4, a configured shadcn components.json and a CSS build that processes Tailwind imports. This preview uses shadcn 4.24.1. The private UI source version is 0.0.7.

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
npx shadcn@4.24.1 add @usoro/dialog
npx shadcn@4.24.1 add @usoro/select
npx shadcn@4.24.1 add @usoro/combobox
```

The CLI copies each component under your UI alias in an `usoro` folder. It installs React Aria, clsx and tailwind-merge. Button and Dialog include CVA recipes. Select and Combobox share a CVA recipe and option list through `@usoro/options`. Either can be installed alone. Supply a React Aria compatible trigger for Dialog. The shared core includes the class helper and theme. Your existing Button and cn helper keep their paths.

With the default aliases, import the theme once in your app entry point and use Button like this.

```tsx
import "@/components/ui/usoro/theme.css"
import { Button } from "@/components/ui/usoro/button/button"

export function Save() {
  return <Button variant="primary" size="sm" type="submit">Save</Button>
}
```

Keep the theme as a separate CSS entry so its `usoro:` prefix stays local to that compilation. It omits Preflight. Add an `@source` path in that stylesheet for any extra prefixed utilities used outside the supplied files. Review changes before overwriting edited copies during updates.

## Bring your own design system

With the same registry configuration, run this command on its own.

```sh
npx shadcn@4.24.1 add @usoro/contracts
```

The CLI uses the lib alias, normally `lib/usoro`. It installs Zod 4 and copies `component.ts`, `button.example.json`, `generate.mjs` and `contracts.md`. No Usoro theme, React Aria, or UI components are required. The shadcn project configuration is only needed for this installation method.

Follow [the adaptation guide](contracts.md) before using the sample. Your team owns the reviewed record. Rerun validation when your component API changes.

## Maintain the registry

After editing the catalog, run `pnpm build` and `pnpm reference`. Run `pnpm registry` after changing any registry source, guide or dependency. Commit registry.json and r/*.json together. The regular tests check for stale output. The CLI reads the generated item files directly.

Run `pnpm test:registry` on macOS or Linux with npm and network access. It serves the local items on loopback, checks the contract against an existing Button in a temporary project, installs Usoro Button, adds Combobox, Select, Checkbox, TextField and Dialog, and checks TypeScript and Tailwind after each install. The fixture is removed on exit.
