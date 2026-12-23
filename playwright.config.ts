import { defineConfig, devices } from "@playwright/test";

const PORT = 3107;
const channel = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    // Headless browsers draw the snow on the CPU, which starves everything else.
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: [
    { command: "node e2e/database.mts", port: 54329 },
    {
      command: `npx next dev --port ${PORT}`,
      url: `http://localhost:${PORT}`,
      timeout: 120_000,
      // These win over .env.local. No Arcjet key: it would block the test browser.
      env: {
        DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:54329/postgres",
        LETTER_SECRET: "only-for-tests-only-for-tests-only-for-tests",
        ARCJET_KEY: "",
      },
    },
  ],
});
