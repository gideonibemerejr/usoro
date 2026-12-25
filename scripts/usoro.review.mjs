// Repo-specific evidence, separate from Git and agent discovery.
const shared =
  /^(?:package\.json|pnpm-.*yaml|turbo\.json|tsconfig\.json|eslint\.config\.mjs|scripts\/(?:create-usoro|registry|release|protect-main|verify-release|check-consumer|theme)\.mjs|\.github\/workflows\/)/;
const ui =
  /^(?:packages\/ui\/|stories\/|\.storybook\/|r\/|registry\.json|tests\/(?:a11y|browser|static-stories|interactions|visual)\.mjs)/;
const design =
  /^(?:figma[/.]|contracts\/|packages\/contracts\/|scripts\/(?:handoff|theme|rebind)\.|examples\/)/;

export const profile = {
  always: ["intent", "correctness", "security", "conventions"],
  rules: [
    {
      critic: "complexity",
      match: (file) =>
        !/\.(?:md|txt)$/i.test(file) ||
        file === "AGENTS.md" ||
        file.startsWith(".agents/"),
      checks: [
        "Check duplicate component inventories, generated files and optional dependencies.",
      ],
    },
    {
      critic: "react",
      match: (file) =>
        shared.test(file) || ui.test(file) || /\.[jt]sx$/.test(file),
      checks: [
        "Check subpath imports, client directives, hooks, keyboard focus, async recovery and narrow layouts.",
      ],
      guides: [
        {
          names: ["vercel:react-best-practices", "vercel-react-best-practices"],
          fallback:
            "Inspect client boundaries, bundles, effect cleanup and render dependencies.",
        },
        {
          names: ["stories", "write-story"],
          fallback:
            "Use pnpm exec storybook skills stories and pnpm exec storybook skills write-story. Compare the built index, state coverage and browser evidence.",
        },
        {
          names: ["chromatic-monorepo-config"],
          fallback:
            "Inspect root build, preview imports and Git history. Report whether a hosted baseline exists.",
        },
      ],
    },
    {
      critic: "conventions",
      match: (file) => design.test(file) || shared.test(file) || ui.test(file),
      checks: [
        "Compare reviewed records, exports, generated references, registry and offline handoff. Identify proposed Figma choices separately.",
      ],
    },
    {
      critic: "security",
      match: (file) =>
        file.startsWith(".github/workflows/") || /chromatic/i.test(file),
      checks: [
        "Check permissions, token scope, upload triggers, fork isolation and human visual review.",
      ],
      guides: [
        {
          names: ["chromatic-setup-ci"],
          fallback:
            "Check the Actions workflow against https://docs.chromatic.com/docs/github-actions/.",
        },
      ],
    },
  ],
};
