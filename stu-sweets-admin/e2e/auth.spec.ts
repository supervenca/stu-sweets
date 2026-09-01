import { test, expect } from "@playwright/test";
import { login, loginAsAdmin } from "./helpers/login";

test.describe("login", () => {
  test("valid credentials log the admin in and land past /login", async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByRole("menuitem", { name: "Orders" })).toBeVisible();
  });

  test("wrong credentials show an error and keep the user on /login", async ({ page }) => {
    // Uses a made-up email rather than the real admin address on purpose:
    // login is rate-limited (5 attempts / 15 min per ip+email, see
    // rateLimit.middleware.ts), and this suite runs against the shared demo
    // deployment — repeated runs must not risk locking out the real admin
    // account for everyone else using the demo.
    await login(page, "nonexistent-e2e-test@stu-sweets.local", "whatever-password");
    await expect(page.getByText(/wrong email or password/i)).toBeVisible({
      timeout: 30_000,
    });
    await expect(page).toHaveURL(/\/login/);
  });

  test("an unauthenticated visitor hitting a protected route is redirected to /login", async ({ page }) => {
    // Each test gets a fresh, isolated browser context (no stored cookie or
    // localStorage token), so this page is inherently "logged out".
    await page.goto("/orders");
    await expect(page).toHaveURL(/\/login/);
  });
});
