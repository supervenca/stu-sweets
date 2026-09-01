import { chromium, type FullConfig } from "@playwright/test";
import path from "node:path";
import dotenv from "dotenv";
import { login } from "./helpers/login";

dotenv.config({ path: ".env.e2e" });

export const STORAGE_STATE_PATH = path.resolve(import.meta.dirname, ".auth/admin.json");

// Logs in exactly once for the whole suite and saves the resulting
// localStorage token (see shared/utils/authToken.ts) as Playwright
// storageState, reused by orders/products specs. Login against the live
// demo is rate-limited (5 / 15 min per ip+email, see
// rateLimit.middleware.ts) — repeating this per test file/run would risk
// locking the real admin account out of the shared demo deployment.
export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL;
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();

  await login(page, process.env.E2E_ADMIN_EMAIL!, process.env.E2E_ADMIN_PASSWORD!);
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), {
    timeout: 30_000,
  });

  await context.storageState({ path: STORAGE_STATE_PATH });
  await browser.close();
}
