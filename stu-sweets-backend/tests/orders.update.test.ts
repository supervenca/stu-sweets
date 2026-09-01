import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import { createCategory, createProduct, uniqueName } from "./helpers/fixtures.js";

describe("updating an order only touches mutable fields", () => {
  let adminToken: string;

  beforeAll(async () => {
    adminToken = await loginAsAdmin();
  });

  it("updates status/comment while leaving id, items and createdAt untouched", async () => {
    const category = await createCategory();
    const product = await createProduct(category.id, 12);

    const createRes = await request(app)
      .post("/orders")
      .send({
        customerName: "Update Test",
        customerEmail: `${uniqueName("update")}@example.com`,
        items: [{ productId: product.id, quantity: 2 }],
      });
    expect(createRes.status).toBe(201);

    const { id, createdAt, items } = createRes.body;

    const updateRes = await request(app)
      .put(`/internal/orders/${id}`)
      .set(bearer(adminToken))
      .send({ status: "CONFIRMED", comment: "Ready by Friday" });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.id).toBe(id);
    expect(updateRes.body.createdAt).toBe(createdAt);
    expect(updateRes.body.status).toBe("CONFIRMED");
    expect(updateRes.body.comment).toBe("Ready by Friday");
    expect(updateRes.body.items).toHaveLength(items.length);
    expect(updateRes.body.items[0].id).toBe(items[0].id);
  });

  it("rejects an update payload that tries to touch items directly (strict schema)", async () => {
    const category = await createCategory();
    const product = await createProduct(category.id, 12);

    const createRes = await request(app)
      .post("/orders")
      .send({
        customerName: "Strict Schema Test",
        customerEmail: `${uniqueName("strict")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
      });
    expect(createRes.status).toBe(201);

    const res = await request(app)
      .put(`/internal/orders/${createRes.body.id}`)
      .set(bearer(adminToken))
      .send({ items: [] });

    expect(res.status).toBe(400);
  });

  it("returns 404 when updating a non-existent order", async () => {
    const res = await request(app)
      .put("/internal/orders/999999999")
      .set(bearer(adminToken))
      .send({ status: "CONFIRMED" });

    expect(res.status).toBe(404);
  });
});
