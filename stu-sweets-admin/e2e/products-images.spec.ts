import { test, expect, type Page } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { uniqueName, backendContext, deleteProductViaApi, readStoredAdminToken } from "./helpers/api";

// The create form has one name input per language (BG / EN / RU); all are required.
async function fillProductName(page: Page, name: string) {
  for (const lang of ["BG", "EN", "RU"]) {
    await page.getByPlaceholder(`Name (${lang})`).fill(name);
  }
}
import { STORAGE_STATE_PATH } from "./global-setup";

test.use({ storageState: STORAGE_STATE_PATH });

const testImage = path.resolve(import.meta.dirname, "fixtures/test-image.png");

// Generated on the fly (not committed) so the repo doesn't carry a 6MB binary fixture.
function makeOversizedFile(): string {
  const filePath = path.join(os.tmpdir(), `oversized-${Date.now()}.png`);
  fs.writeFileSync(filePath, Buffer.alloc(6 * 1024 * 1024));
  return filePath;
}

test.describe("product creation and image management", () => {
  test("creates a product via the UI, uploads and reorders images, then cleans up", async ({ page }) => {
    const token = readStoredAdminToken();
    const api = await backendContext();
    const productName = uniqueName("e2e-product-ui");
    let productId: number | undefined;

    try {
      await page.goto("/products");

      await fillProductName(page, productName);
      await page.getByPlaceholder("Price (€)").fill("9.5");
      await page.getByRole("button", { name: "Add" }).click();

      await expect(page.getByText("Product added!")).toBeVisible({ timeout: 30_000 });

      const row = page.locator("tr", { hasText: productName });
      await expect(row).toBeVisible();

      // Look up the id for cleanup regardless of how the rest of the test goes.
      const productsRes = await api.get("/internal/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const products = await productsRes.json();
      productId = products.find((p: { nameEn: string }) => p.nameEn === productName)?.id;
      expect(productId).toBeTruthy();

      // Upload two images one at a time (the multi-select-in-one-batch case
      // has its own dedicated test below) so move-up/move-down have
      // something to do.
      const fileInput = row.locator('input[type="file"]');
      await fileInput.setInputFiles(testImage);
      const images = row.locator("img");
      await expect(images).toHaveCount(1, { timeout: 30_000 });

      await fileInput.setInputFiles(testImage);
      await expect(images).toHaveCount(2, { timeout: 30_000 });

      const firstImageSrcBefore = await images.nth(0).getAttribute("src");

      // Move the second image up — the first and second thumbnails should swap.
      await row.getByRole("button", { name: "↓" }).first().click();
      await expect(async () => {
        const firstImageSrcAfter = await images.nth(0).getAttribute("src");
        expect(firstImageSrcAfter).not.toBe(firstImageSrcBefore);
      }).toPass({ timeout: 15_000 });

      // Remove one image.
      await row.getByRole("button", { name: "✕" }).first().click();
      await expect(images).toHaveCount(1, { timeout: 15_000 });

      // Delete the product itself through the UI (exercises the real delete flow).
      await row.getByRole("button", { name: "Delete" }).click();
      await page.getByRole("button", { name: "OK" }).click();
      await expect(page.getByText("Deleted")).toBeVisible();
      await expect(page.locator("tr", { hasText: productName })).toHaveCount(0);
      productId = undefined; // already cleaned up via the UI
    } finally {
      if (productId) {
        await deleteProductViaApi(api, token, productId).catch(() => {});
      }
      await api.dispose();
    }
  });

  // Regression test for a bug this suite caught: AntD's <Upload multiple>
  // calls `beforeUpload(file, fileList)` once per selected file, but
  // `fileList` is the *entire* batch every time. handleUploadImages() used
  // to naively upload the whole `fileList` on each call, so selecting N
  // files at once uploaded N×N images instead of N. Fixed by only uploading
  // once, on the last file in the batch (ProductsPage.tsx).
  test("selecting 2 files at once uploads exactly 2 images, not 4", async ({ page }) => {
    const token = readStoredAdminToken();
    const api = await backendContext();
    const productName = uniqueName("e2e-product-dupe-bug");
    let productId: number | undefined;

    try {
      await page.goto("/products");
      await fillProductName(page, productName);
      await page.getByPlaceholder("Price (€)").fill("9.5");
      await page.getByRole("button", { name: "Add" }).click();
      await expect(page.getByText("Product added!")).toBeVisible({ timeout: 30_000 });

      const row = page.locator("tr", { hasText: productName });
      const productsRes = await api.get("/internal/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const products = await productsRes.json();
      productId = products.find((p: { nameEn: string }) => p.nameEn === productName)?.id;

      await row.locator('input[type="file"]').setInputFiles([testImage, testImage]);

      await expect(row.locator("img")).toHaveCount(2, { timeout: 30_000 });
    } finally {
      if (productId) {
        await deleteProductViaApi(api, token, productId).catch(() => {});
      }
      await api.dispose();
    }
  });

  // Regression test for the "delay before the max-size error appears" issue:
  // beforeUpload now rejects oversized files client-side (ProductsPage.tsx),
  // before any network request — so the error should show up near-instantly
  // rather than after a full upload round trip, and no image gets added.
  test("an oversized file is rejected immediately, client-side, with no image added", async ({ page }) => {
    const token = readStoredAdminToken();
    const api = await backendContext();
    const productName = uniqueName("e2e-product-oversized");
    let productId: number | undefined;
    const oversizedFile = makeOversizedFile();

    try {
      await page.goto("/products");
      await fillProductName(page, productName);
      await page.getByPlaceholder("Price (€)").fill("9.5");
      await page.getByRole("button", { name: "Add" }).click();
      await expect(page.getByText("Product added!")).toBeVisible({ timeout: 30_000 });

      const row = page.locator("tr", { hasText: productName });
      const productsRes = await api.get("/internal/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const products = await productsRes.json();
      productId = products.find((p: { nameEn: string }) => p.nameEn === productName)?.id;

      await row.locator('input[type="file"]').setInputFiles(oversizedFile);

      // Short timeout on purpose: a client-side check should be near-instant,
      // not "eventually, after the file finishes uploading".
      await expect(page.getByText(/exceeds 5mb limit/i)).toBeVisible({ timeout: 3_000 });
      await expect(row.locator("img")).toHaveCount(0);
    } finally {
      fs.unlinkSync(oversizedFile);
      if (productId) {
        await deleteProductViaApi(api, token, productId).catch(() => {});
      }
      await api.dispose();
    }
  });
});
