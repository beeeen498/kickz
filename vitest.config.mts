import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests (#19): plain logic in lib/ and store/, no browser. Named
// *.test.ts next to the code; the Playwright tests in e2e/ end in .spec.ts
// and are not picked up.
export default defineConfig({
  resolve: {
    // the same "@/" shortcut as tsconfig.json
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
