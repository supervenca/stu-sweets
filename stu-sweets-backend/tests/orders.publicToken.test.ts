import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import { createCategory, createProduct, uniqueName } from "./helpers/fixtures.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

describe("public order lookup by publicToken", () => {
  let created: request.Response;

  beforeAll(async () => {
    const category = await createCategory();
    const product = await createProduct(category.id, 12);

    created = await request(app)
      .post("/orders")
      .send({
        customerName: "Token Test",
        customerEmail: `${uniqueName("token")}@example.com`,
        customerPhone: "+359888123456",
        items: [{ productId: product.id, quantity: 2 }],
      });
  });

  it("returns an unguessable publicToken when the order is created", () => {
    expect(created.status).toBe(201);
    expect(created.body.publicToken).toMatch(UUID_RE);
    expect(created.body).not.toHaveProperty("clientId");
  });

  it("returns the order by its publicToken, without internal fields", async () => {
    const res = await request(app).get(`/orders/${created.body.publicToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.body.id);
    expect(res.body.customerName).toBe("Token Test");
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].product).toEqual(
      expect.objectContaining({
        nameBg: expect.any(String),
        nameEn: expect.any(String),
        nameRu: expect.any(String),
      })
    );
    expect(res.body).not.toHaveProperty("clientId");
    expect(res.body).not.toHaveProperty("invoices");
  });

  it("does not expose orders by their sequential id anymore", async () => {
    const res = await request(app).get(`/orders/${created.body.id}`);
    expect(res.status).toBe(404);
  });

  it("returns 404 for an unknown or malformed token", async () => {
    const unknown = await request(app).get(
      "/orders/00000000-0000-4000-8000-000000000000"
    );
    expect(unknown.status).toBe(404);

    const malformed = await request(app).get("/orders/not-a-token");
    expect(malformed.status).toBe(404);
  });

  it("still lets admins fetch the order by id via the internal route", async () => {
    const token = await loginAsAdmin();
    const res = await request(app)
      .get(`/internal/orders/${created.body.id}`)
      .set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.publicToken).toBe(created.body.publicToken);
  });
});
