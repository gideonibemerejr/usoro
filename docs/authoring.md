# Usoro component authoring

## Public API

Expose each component through its own package subpath. Keep the named component, its props and any reusable variant recipe together at that entry. Keep the class helper internal. Do not import private source paths from a consuming app.

Use CVA for explicit visual choices such as Button size and emphasis. Infer their public types with VariantProps. React Aria owns keyboard handling, disabled state, selection and focus. A component with one visual treatment can use a simple class list.

## Override styles

Import the theme once. The built CSS covers classes used in the component sources. Additional utilities need to be emitted by the consuming app with its own matching Tailwind configuration. Plain CSS selectors work without Tailwind.

```tsx
import "@gideonjr/ui/theme.css"
import { Button, buttonVariants } from "@gideonjr/ui/button"
import { Checkbox } from "@gideonjr/ui/checkbox"

<Button className="gj:px-3 account-save">Save</Button>
<Checkbox className={({ isSelected }) => isSelected ? "selected" : ""}>
  Show my name
</Checkbox>
```

Static strings and React Aria callbacks are merged after the base classes. For conflicting gj-prefixed utilities the last one wins. Unprefixed app classes are preserved. The buttonVariants recipe returns the base class string for a given size and variant. It does not add any button behavior.

## Styling hooks

| Component | Root | Descendants |
| --- | --- | --- |
| Button | button | Root exposes data-variant and data-size |
| Checkbox | checkbox | checkbox-indicator, checkbox-label |
| TextField | text-field | text-field-label, text-field-input, text-field-description, text-field-error |

Use data-slot to target individual parts. Description and error are conditional.

```css
.account [data-slot="text-field-input"] {
  border-radius: 0.25rem;
}
```

## Before merging

Run pnpm test, pnpm build:storybook and pnpm test:browser. Inspect both subpath type declarations and rendered DOM. Update the catalog, stories, corresponding Figma choices and mapping tests when a new visual choice ships. Class overrides are implementation details and do not become new design variants.
