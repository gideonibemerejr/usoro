---
title: Start fresh
---

Use the private workspace archive with Node 24 and pnpm 11.25.0. Run these commands from the directory containing pnpm-workspace.yaml.

## Run locally

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm docs
```

Run `pnpm storybook` in a second terminal to browse every story. The packages are local workspace dependencies.

## Connect Figma

[Duplicate the starter](https://www.figma.com/design/r0Fc00yjWn1SyW7GqEpjfT?node-id=3-95). Replace the URL in each template under figma with the corresponding component set in your copy. Update imports if your package names differ.

Run `pnpm figma:parse` and review the three templates. This checks local parsing only. Publication and Dev Mode verification remain separate steps.
