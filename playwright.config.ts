import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  // 3D is drawn on the CPU (software WebGL): with several tests at once, the
  // heaviest model test (open the Dunk Low twice) takes up to ~2 minutes
  timeout: 180_000,
  fullyParallel: true,
  // 2 at a time: each software-WebGL browser uses several CPU cores, and 4 at
  // once overloaded an 8-core Mac (slowest test went from ~1 to over 4 minutes)
  workers: 2,
  forbidOnly: !!process.env.CI,
  // no retries: a retry could hide a flaky return of a real bug
  retries: 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1400, height: 900 },
        launchOptions: {
          // software WebGL so three.js renders without a GPU (CI, headless)
          args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        },
      },
    },
  ],
  // e2e tests run against a production build, not the dev server
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
