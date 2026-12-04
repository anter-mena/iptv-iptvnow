import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["dist/**", ".astro/**", ".vercel/**"]),
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    ...reactHooks.configs.flat["recommended-latest"],
  },
  ...astro.configs.recommended,
  {
    // Same severities the previous Next.js config (eslint-config-next/typescript) used.
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-unused-expressions": "warn",
    },
  },
  {
    // Inline <script>s in .astro files: the analytics snippets are kept verbatim.
    files: ["**/*.astro/*"],
    rules: { "prefer-rest-params": "off" },
  },
]);
