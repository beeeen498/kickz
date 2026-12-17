import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// The e2e tests against the live site, after a merge (#44): no local build,
// same browser settings. Run with scripts/test-live.sh, which keeps each
// run's results in its own folder.
export default defineConfig({
  ...base,
  webServer: undefined,
  use: { ...base.use, baseURL: "https://kickz-kappa.vercel.app" },
});
