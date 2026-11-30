import { defineConfig, devices } from "@playwright/test";

/**
 * Runs against a production build: `NEXT_PUBLIC_API_MODE=mock npm run build` (mock) or `live` first, since NEXT_PUBLIC_*
 * values are inlined at build time. Not installed on the dev PC; CI and the VM run it (see .github/workflows).
 * E2E_PORT picks the port (default 3010); the server binds to 127.0.0.1 only.
 */
const PORT = Number(process.env.E2E_PORT ?? 3010);
const URL = `http://127.0.0.1:${PORT}`;
// E2E_BASE_URL runs the same specs against a deployed site (no local server is started).
// E2E_CHANNEL picks an installed browser, for example "msedge" on a PC without `playwright install`.
const BASE_URL = process.env.E2E_BASE_URL;
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: BASE_URL ?? URL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], ...(process.env.E2E_CHANNEL ? { channel: process.env.E2E_CHANNEL } : {}) },
    },
  ],
  webServer: BASE_URL
    ? undefined
    : {
        command: `npx next start -H 127.0.0.1 -p ${PORT}`,
        url: URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
