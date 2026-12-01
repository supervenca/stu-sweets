import { request, type APIRequestContext } from "@playwright/test";
import fs from "node:fs";
import { STORAGE_STATE_PATH } from "../global-setup";

export function uniqueName(base: string) {
  return `${base}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

// Раскручиваем backend перед первым запросом — на Render Free он засыпает
// после простоя, и первый запрос после сна может идти 30-60с.
export async function backendContext(): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: process.env.E2E_BACKEND_URL,
    timeout: 90_000,
  });
}

// Заказы пока нельзя создать из самой админки (нет формы "новый заказ" —
// они приходят от будущего сторфронта), поэтому для E2E-тестов заказов
// заводим заказ напрямую через публичный API, как это сделал бы клиент.
export async function seedOrder(api: APIRequestContext, productId: number) {
  const res = await api.post("/orders", {
    data: {
      customerName: "Playwright E2E",
      customerEmail: `${uniqueName("e2e-order")}@example.com`,
      items: [{ productId, quantity: 1 }],
    },
  });

  if (!res.ok()) {
    throw new Error(`Failed to seed order: ${res.status()} ${await res.text()}`);
  }

  return res.json();
}

// Reuses the token global-setup.ts already obtained (and saved as Playwright
// storageState) instead of logging in again — see the rate-limit note there.
export function readStoredAdminToken(): string {
  const state = JSON.parse(fs.readFileSync(STORAGE_STATE_PATH, "utf-8"));

  for (const origin of state.origins ?? []) {
    const entry = origin.localStorage?.find(
      (item: { name: string; value: string }) =>
        item.name === "stu_sweets_admin_token"
    );
    if (entry) return entry.value;
  }

  throw new Error(
    `Could not find admin token in ${STORAGE_STATE_PATH} — did global-setup.ts run?`
  );
}

export async function createProductViaApi(
  api: APIRequestContext,
  token: string,
  price = 15
) {
  const name = uniqueName("e2e-product");
  const res = await api.post("/internal/products", {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      nameBg: name,
      nameEn: name,
      nameRu: name,
      price,
      descriptionEn: "Playwright E2E fixture product",
    },
  });

  if (!res.ok()) {
    throw new Error(`Failed to seed product: ${res.status()} ${await res.text()}`);
  }

  return res.json();
}

export async function deleteOrderViaApi(
  api: APIRequestContext,
  token: string,
  orderId: number
) {
  await api.delete(`/internal/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function deleteProductViaApi(
  api: APIRequestContext,
  token: string,
  productId: number
) {
  await api.delete(`/internal/products/${productId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
