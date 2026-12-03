import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/prisma/client.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import {
  createCategory,
  createProduct,
  createCakeConfigFor,
  uniqueName,
  flavorOption,
} from "./helpers/fixtures.js";

function orderCake(productId: number, size: string) {
  return request(app)
    .post("/orders")
    .send({
      customerName: "Size Test",
      customerEmail: `${uniqueName("size")}@example.com`,
      items: [
        {
          productId,
          quantity: 2,
          cakeConfig: { size, flavorId: "flavor-chocolate", colorId: "color-red" },
        },
      ],
    });
}

describe("cake sizes are priced per size from the product's CakeConfig", () => {
  let token: string;
  let categoryId: number;

  beforeAll(async () => {
    token = await loginAsAdmin();
    categoryId = (await createCategory({ requiresCakeOptions: true })).id;
  });

  it("charges the size price (not the product price) for every size, XL included", async () => {
    const product = await createProduct(categoryId, 10);
    await createCakeConfigFor(product.id, {
      smallPrice: 25,
      mediumPrice: 55,
      largePrice: 90,
      xlPrice: 120,
    });

    for (const [size, price] of [
      ["SMALL", 25],
      ["MEDIUM", 55],
      ["LARGE", 90],
      ["XL", 120],
    ] as const) {
      const res = await orderCake(product.id, size);
      expect(res.status).toBe(201);
      expect(Number(res.body.items[0].price)).toBeCloseTo(price);
      expect(Number(res.body.total)).toBeCloseTo(price * 2);
      expect(res.body.items[0].cakeConfig.size).toBe(size);
    }
  });

  it("rejects a size the cake isn't offered in", async () => {
    const product = await createProduct(categoryId);
    await createCakeConfigFor(product.id, { xlPrice: null });

    const res = await orderCake(product.id, "XL");
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/not available/);
  });

  it("rejects an unknown size code", async () => {
    const product = await createProduct(categoryId);
    await createCakeConfigFor(product.id);

    expect((await orderCake(product.id, "HUGE")).status).toBe(400);
  });

  it("rejects a cake order when the product has no cake config at all", async () => {
    const product = await createProduct(categoryId);

    const res = await orderCake(product.id, "SMALL");
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/no cake options configured/);
  });

  it("requires at least one size price when creating a cake config", async () => {
    const product = await createProduct(categoryId);

    const none = await request(app)
      .post(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ flavor: [flavorOption("Chocolate")], smallPrice: null });
    expect(none.status).toBe(400);

    const ok = await request(app)
      .post(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ flavor: [flavorOption("Chocolate")], mediumPrice: 55, xlPrice: 130 });
    expect(ok.status).toBe(201);
    expect(ok.body).toEqual(
      expect.objectContaining({ smallPrice: null, mediumPrice: "55", largePrice: null, xlPrice: "130" })
    );
  });

  it("lets an update drop a size but not all of them", async () => {
    const product = await createProduct(categoryId);
    await createCakeConfigFor(product.id, {
      smallPrice: 25,
      mediumPrice: null,
      largePrice: null,
      xlPrice: null,
    });

    const dropLast = await request(app)
      .patch(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ smallPrice: null });
    expect(dropLast.status).toBe(400);

    const swap = await request(app)
      .patch(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ smallPrice: null, xlPrice: 150 });
    expect(swap.status).toBe(200);
    expect(swap.body).toEqual(expect.objectContaining({ smallPrice: null, xlPrice: "150" }));
  });

  it("keeps the product price equal to the cheapest offered size", async () => {
    const product = await createProduct(categoryId, 10);

    const created = await request(app)
      .post(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ flavor: [flavorOption("Chocolate")], mediumPrice: 55, xlPrice: 130 });
    expect(created.status).toBe(201);
    let stored = await prisma.product.findUnique({ where: { id: product.id } });
    expect(Number(stored?.price)).toBe(55);

    const updated = await request(app)
      .patch(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ smallPrice: 28 });
    expect(updated.status).toBe(200);
    stored = await prisma.product.findUnique({ where: { id: product.id } });
    expect(Number(stored?.price)).toBe(28);

    const list = await request(app).get("/internal/products").set(bearer(token));
    const row = list.body.find((p: { id: number }) => p.id === product.id);
    expect(row.cakeConfig).toEqual({ id: expect.any(Number) });
  });

  it("doesn't let the admin change a configured cake's price by hand", async () => {
    const product = await createProduct(categoryId, 10);
    await request(app)
      .post(`/internal/cake-config/${product.id}`)
      .set(bearer(token))
      .send({ flavor: [flavorOption("Chocolate")], smallPrice: 25 });

    const changed = await request(app)
      .patch(`/internal/products/${product.id}`)
      .set(bearer(token))
      .send({ price: 30 });
    expect(changed.status).toBe(400);
    expect(changed.body.error).toMatch(/cake configuration/);

    // other fields (and an unchanged price) are fine
    const renamed = await request(app)
      .patch(`/internal/products/${product.id}`)
      .set(bearer(token))
      .send({ nameEn: "Renamed cake", price: 25 });
    expect(renamed.status).toBe(200);
  });

  it("lets the price be set again once the product leaves the cake category", async () => {
    const product = await createProduct(categoryId, 10);
    await createCakeConfigFor(product.id);
    const plainCategory = await prisma.category.create({
      data: { nameBg: uniqueName("plain-bg"), nameEn: uniqueName("plain-en"), nameRu: uniqueName("plain-ru") },
    });

    const res = await request(app)
      .patch(`/internal/products/${product.id}`)
      .set(bearer(token))
      .send({ categoryId: plainCategory.id, price: 12 });
    expect(res.status).toBe(200);
    expect(Number(res.body.price)).toBe(12);
    expect(res.body.cakeConfig).toBeNull();
  });
});
