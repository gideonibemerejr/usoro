import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import storybook from "eslint-plugin-storybook";
import globals from "globals";
import ts from "typescript-eslint";

// Keep layout and quotes in Prettier. Enforce the same correctness rules in
// the packages, generator, tests, design plugin and Storybook.
export default defineConfig(
  globalIgnores([
    "**/dist/**",
    "**/.turbo/**",
    "storybook-static/**",
    "apps/docs/**",
    ".usoro/**",
    "artifacts/**",
  ]),
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    extends: [js.configs.recommended],
    rules: {
      eqeqeq: ["error", "always"],
      "no-var": "error",
      "prefer-const": "error",
      "no-param-reassign": "error",
      "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
      "no-throw-literal": "error",
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-return-assign": "error",
      "no-new-wrappers": "error",
      "no-debugger": "error",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  { files: ["**/*.mjs"], languageOptions: { globals: globals.nodeBuiltin } },
  {
    files: [
      "tests/browser.mjs",
      "tests/interactions.mjs",
      "tests/visual.mjs",
      "scripts/check-consumer.mjs",
      "tests/a11y.mjs",
      "scripts/editor.mjs",
    ],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["figma/code.js"],
    languageOptions: { globals: { figma: "readonly" } },
  },
  { files: ["**/*.{ts,tsx}"], extends: [ts.configs.recommended] },
  {
    files: ["**/*.tsx", "packages/ui/src/**/*.ts"],
    plugins: { "react-hooks": hooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@gideonjr/ui",
              message: "Use a component subpath, e.g. @gideonjr/ui/button.",
            },
          ],
        },
      ],
    },
  },
  storybook.configs["flat/recommended"],
);
