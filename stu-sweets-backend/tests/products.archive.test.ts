import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/prisma/client.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import { createCategory, createProduct, uniqueName } from "./helpers/fixtures.js";

async function placeOrder(productId: number) {
  return request(app)
    .post("/orders")
    .send({
      customerName: "Archive Test",
      customerEmail: `${uniqueName("archive")}@example.com`,
      customerPhone: "+359888123456",
      items: [{ productId, quantity: 1 }],
    });
}

describe("deleting / archiving products", () => {
  let token: string;
  let categoryId: number;

  beforeAll(async () => {
    token = await loginAsAdmin();
    categoryId = (await createCategory()).id;
  });

  it("deletes a product that was never ordered", async () => {
    const product = await createProduct(categoryId);

    const res = await request(app)
      .delete(`/internal/products/${product.id}`)
      .set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true });
    expect(await prisma.product.findUnique({ where: { id: product.id } })).toBeNull();
  });

  it("refuses to delete an ordered product and suggests archiving it", async () => {
    const product = await createProduct(categoryId);
    expect((await placeOrder(product.id)).status).toBe(201);

    const res = await request(app)
      .delete(`/internal/products/${product.id}`)
      .set(bearer(token));

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/Archive it instead/);
    const stored = await prisma.product.findUnique({ where: { id: product.id } });
    expect(stored?.archivedAt).toBeNull();
  });

  it("archives an ordered product: hidden from the storefront, order kept intact", async () => {
    const product = await createProduct(categoryId);
    await prisma.product.update({
      where: { id: product.id },
      data: { isBestseller: true, isCartRecommendation: true },
    });
    const order = await placeOrder(product.id);
    expect(order.status).toBe(201);

    const res = await request(app)
      .post(`/internal/products/${product.id}/archive`)
      .set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.archivedAt).toEqual(expect.any(String));

    const stored = await prisma.product.findUnique({ where: { id: product.id } });
    expect(stored?.archivedAt).toBeInstanceOf(Date);
    expect(stored?.isBestseller).toBe(false);
    expect(stored?.isCartRecommendation).toBe(false);

    // hidden from the storefront
    expect((await request(app).get(`/products/${product.id}`)).status).toBe(404);
    const publicList = await request(app).get("/products");
    expect(publicList.body.map((p: { id: number }) => p.id)).not.toContain(product.id);

    // hidden from the default admin list, shown in the archived one
    const active = await request(app).get("/internal/products").set(bearer(token));
    expect(active.body.map((p: { id: number }) => p.id)).not.toContain(product.id);
    const archived = await request(app)
      .get("/internal/products?archived=true")
      .set(bearer(token));
    expect(archived.body.map((p: { id: number }) => p.id)).toContain(product.id);

    // the existing order still shows the product
    const publicOrder = await request(app).get(`/orders/${order.body.publicToken}`);
    expect(publicOrder.status).toBe(200);
    expect(publicOrder.body.items[0].product.nameEn).toBe(product.nameEn);
  });

  it("rejects new orders for an archived product", async () => {
    const product = await createProduct(categoryId);
    await prisma.product.update({
      where: { id: product.id },
      data: { archivedAt: new Date() },
    });

    const res = await placeOrder(product.id);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/no longer available/);
  });

  it("restores an archived product to the storefront", async () => {
    const product = await createProduct(categoryId);
    await prisma.product.update({
      where: { id: product.id },
      data: { archivedAt: new Date() },
    });

    const res = await request(app)
      .post(`/internal/products/${product.id}/restore`)
      .set(bearer(token));

    expect(res.status).toBe(200);
    expect(res.body.archivedAt).toBeNull();
    expect((await request(app).get(`/products/${product.id}`)).status).toBe(200);
  });

  it("returns 404 when deleting, archiving or restoring a missing product", async () => {
    const del = await request(app).delete("/internal/products/999999999").set(bearer(token));
    expect(del.status).toBe(404);

    const archive = await request(app)
      .post("/internal/products/999999999/archive")
      .set(bearer(token));
    expect(archive.status).toBe(404);

    const restore = await request(app)
      .post("/internal/products/999999999/restore")
      .set(bearer(token));
    expect(restore.status).toBe(404);
  });
});
