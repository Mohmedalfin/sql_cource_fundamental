import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

/** Chromium bawaan lingkungan cloud; di mesin lain dipakai unduhan Playwright. */
const preinstalled = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 30_000 },
  use: {
    baseURL: "http://localhost:3100",
    ...devices["Desktop Chrome"],
    launchOptions: existsSync(preinstalled) ? { executablePath: preinstalled } : {},
  },
  // Selalu terhadap build produksi: di sana susunan worker yang biasa gagal.
  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    env: { TEST_PAGES: "1" },
    url: "http://localhost:3100",
    timeout: 300_000,
    reuseExistingServer: false,
  },
});
