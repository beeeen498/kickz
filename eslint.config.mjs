// ESLint (flat config), as in the Next.js 16 docs:
// https://nextjs.org/docs/app/api-reference/config/eslint
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // last: turns off style rules that would fight with Prettier
  prettier,
  globalIgnores([
    // default ignores of eslint-config-next
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // test output
    "test-results/**",
    "test-results-live/**",
    "playwright-report/**",
  ]),
]);

export default eslintConfig;
