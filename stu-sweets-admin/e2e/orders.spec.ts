import { test, expect } from "@playwright/test";
import {
  backendContext,
  seedOrder,
  createProductViaApi,
  deleteOrderViaApi,
  deleteProductViaApi,
  readStoredAdminToken,
} from "./helpers/api";
import { STORAGE_STATE_PATH } from "./global-setup";

test.use({ storageState: STORAGE_STATE_PATH });

test.describe("order status update & delete", () => {
  test("editing status on the orders page reflects the change, then the order can be deleted", async ({ page }) => {
    const token = readStoredAdminToken();
    const api = await backendContext();

    const product = await createProductViaApi(api, token);
    const order = await seedOrder(api, product.id);

    try {
      await page.goto("/orders");

      // Identify the row by order ID, not customer email: entering edit mode
      // (below) swaps the Email/Customer/Comment cells for <Input>s, whose
      // value isn't part of the row's text content — a `hasText` filter on
      // the email would then match zero rows for every locator afterwards.
      // The ID cell is never replaced with an input, so it stays a stable anchor.
      const row = page.locator("tr").filter({
        has: page.locator(`td:text-is("${order.id}")`),
      });
      await expect(row).toBeVisible({ timeout: 30_000 });
      await expect(row.getByText(order.customerEmail)).toBeVisible();
      await expect(row.getByText("PENDING", { exact: true })).toBeVisible();

      await row.getByRole("button", { name: "Edit" }).click();
      // AntD's Select (via @rc-component/select in this antd version) puts
      // the actual `role="combobox"` on a hidden, zero-size input, so it's
      // not clickable directly — click the visible status text instead,
      // which sits right next to it and the click handler picks up on bubble.
      await row.getByText("PENDING", { exact: true }).click();
      await page.getByTitle("CONFIRMED").click();
      await row.getByRole("button", { name: "Save" }).click();

      await expect(page.getByText("Order updated")).toBeVisible();
      await expect(row.getByText("CONFIRMED", { exact: true })).toBeVisible();

      await row.getByRole("button", { name: "Delete" }).click();
      await page.getByRole("button", { name: "OK" }).click();

      await expect(page.getByText("Order deleted")).toBeVisible();
      await expect(row).toHaveCount(0);
    } finally {
      // Best-effort cleanup in case the UI flow above didn't get to delete
      // the order itself (e.g. an assertion failed partway through) — this
      // is demo data on a shared deployment, not a disposable test DB.
      await deleteOrderViaApi(api, token, order.id).catch(() => {});
      await deleteProductViaApi(api, token, product.id).catch(() => {});
      await api.dispose();
    }
  });
});
