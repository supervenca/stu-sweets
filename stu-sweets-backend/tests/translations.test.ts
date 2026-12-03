import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import { createCategory, createProduct, uniqueName } from "./helpers/fixtures.js";

describe("translated fields (BG/EN/RU)", () => {
  let token: string;

  beforeAll(async () => {
    token = await loginAsAdmin();
  });

  it("creates a product only when all three names are given", async () => {
    const name = uniqueName("i18n-product");

    const missing = await request(app)
      .post("/internal/products")
      .set(bearer(token))
      .send({ nameBg: `${name}-bg`, nameEn: `${name}-en`, price: 10 });
    expect(missing.status).toBe(400);

    const ok = await request(app)
      .post("/internal/products")
      .set(bearer(token))
      .send({
        nameBg: `${name}-bg`,
        nameEn: `${name}-en`,
        nameRu: `${name}-ru`,
        descriptionEn: "Only English description",
        price: 10,
      });
    expect(ok.status).toBe(201);
    expect(ok.body).toEqual(
      expect.objectContaining({
        nameBg: `${name}-bg`,
        nameEn: `${name}-en`,
        nameRu: `${name}-ru`,
        descriptionEn: "Only English description",
        descriptionBg: null,
      })
    );
    expect(ok.body).not.toHaveProperty("name");
  });

  it("rejects an update that blanks out a translation", async () => {
    const category = await createCategory();
    const product = await createProduct(category.id);

    const res = await request(app)
      .patch(`/internal/products/${product.id}`)
      .set(bearer(token))
      .send({ nameRu: "   " });
    expect(res.status).toBe(400);
  });

  it("requires all three category names and keeps each of them unique", async () => {
    const name = uniqueName("i18n-category");
    const body = { nameBg: `${name}-bg`, nameEn: `${name}-en`, nameRu: `${name}-ru` };

    const missing = await request(app)
      .post("/internal/categories")
      .set(bearer(token))
      .send({ nameBg: body.nameBg, nameEn: body.nameEn });
    expect(missing.status).toBe(400);

    const created = await request(app)
      .post("/internal/categories")
      .set(bearer(token))
      .send(body);
    expect(created.status).toBe(201);

    const duplicateEn = await request(app)
      .post("/internal/categories")
      .set(bearer(token))
      .send({ nameBg: `${name}-bg2`, nameEn: body.nameEn, nameRu: `${name}-ru2` });
    expect(duplicateEn.status).toBe(409);
  });
});

describe("cake config options", () => {
  let token: string;
  let productId: number;

  beforeAll(async () => {
    token = await loginAsAdmin();
    const category = await createCategory({ requiresCakeOptions: true });
    productId = (await createProduct(category.id)).id;
  });

  it("assigns ids to new options and keeps existing ids on update", async () => {
    const created = await request(app)
      .post(`/internal/cake-config/${productId}`)
      .set(bearer(token))
      .send({
        flavor: [{ nameBg: "Ванилия", nameEn: "Vanilla", nameRu: "Ваниль" }],
        color: [{ nameBg: "Бял", nameEn: "White", nameRu: "Белый", hex: "#ffffff" }],
        smallPrice: 25,
      });

    expect(created.status).toBe(201);
    const vanilla = created.body.flavor[0];
    expect(vanilla.id).toEqual(expect.any(String));
    expect(created.body.color[0].hex).toBe("#FFFFFF");

    const updated = await request(app)
      .patch(`/internal/cake-config/${productId}`)
      .set(bearer(token))
      .send({
        flavor: [
          vanilla,
          { nameBg: "Шоколад", nameEn: "Chocolate", nameRu: "Шоколад" },
        ],
      });

    expect(updated.status).toBe(200);
    expect(updated.body.flavor).toHaveLength(2);
    expect(updated.body.flavor[0]).toEqual(vanilla);
    expect(updated.body.flavor[1].id).toEqual(expect.any(String));
    expect(updated.body.flavor[1].id).not.toBe(vanilla.id);
  });

  it("rejects options with a missing translation, a bad hex or duplicate ids", async () => {
    const missingTranslation = await request(app)
      .patch(`/internal/cake-config/${productId}`)
      .set(bearer(token))
      .send({ flavor: [{ nameBg: "Ванилия", nameEn: "Vanilla" }] });
    expect(missingTranslation.status).toBe(400);

    const badHex = await request(app)
      .patch(`/internal/cake-config/${productId}`)
      .set(bearer(token))
      .send({ color: [{ nameBg: "Бял", nameEn: "White", nameRu: "Белый", hex: "white" }] });
    expect(badHex.status).toBe(400);

    const option = { id: "same", nameBg: "a", nameEn: "b", nameRu: "c" };
    const duplicateIds = await request(app)
      .patch(`/internal/cake-config/${productId}`)
      .set(bearer(token))
      .send({ flavor: [option, option] });
    expect(duplicateIds.status).toBe(400);
  });

  it("rejects cake options on an order item whose product is not a cake", async () => {
    const category = await createCategory();
    const product = await createProduct(category.id);

    const res = await request(app)
      .post("/orders")
      .send({
        customerName: "Not A Cake",
        customerEmail: `${uniqueName("notcake")}@example.com`,
        items: [
          {
            productId: product.id,
            quantity: 1,
            cakeConfig: { size: "SMALL", flavorId: "x", colorId: "y" },
          },
        ],
      });

    expect(res.status).toBe(400);
  });
});
