import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
const baseURL = `http://localhost:${PORT}`;

/**
 * E2E runs against the production build on its own port (3100, not the dev
 * server's 3000).
 *
 * `reuseExistingServer` stays off everywhere: a server left running by an
 * earlier command can outlive the build it was started from, and after a
 * rebuild it serves stale chunk references - tests then fail against code
 * that no longer exists. Failing fast on a busy port is the honest signal.
 *
 * `next start` serves precompiled routes, where the dev server compiles on
 * demand and can blow past a test timeout on a cold route. Locally the config
 * builds first so `pnpm e2e` is self-contained; CI runs `pnpm build` as its
 * own step before this.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? "github"
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: process.env.CI
      ? `pnpm exec next start -p ${PORT}`
      : `pnpm build && pnpm exec next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
