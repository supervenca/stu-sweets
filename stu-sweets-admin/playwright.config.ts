import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config({ path: ".env.e2e" });

// Гоняем E2E против задеплоенного demo-окружения на Render (см. DEPLOY.md),
// а не против локального dev-сервера — так проверяется то, что реально
// увидит пользователь, включая холодный старт free-инстанса.
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: false,
  retries: 1,
  workers: 1,
  timeout: 90_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL || "https://stu-sweets-admin-panel.onrender.com",
    navigationTimeout: 90_000, // Render free tier cold start can take 30-60s
    actionTimeout: 15_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
