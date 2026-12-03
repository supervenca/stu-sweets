import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import {
  createCategory,
  createProduct,
  createCakeConfigFor,
  uniqueName,
  flavorOption,
  colorOption,
} from "./helpers/fixtures.js";

describe("cake config is snapshotted onto the order at order time", () => {
  let adminToken: string;

  beforeAll(async () => {
    adminToken = await loginAsAdmin();
  });

  it("keeps an existing order's cake config/price unchanged after the product's CakeConfig is edited", async () => {
    const category = await createCategory({ requiresCakeOptions: true });
    const product = await createProduct(category.id, 20);
    await createCakeConfigFor(product.id, {
      flavor: [flavorOption("Chocolate"), flavorOption("Vanilla")],
      mediumPrice: 55,
    });

    const createRes = await request(app)
      .post("/orders")
      .send({
        customerName: "Snapshot Test",
        customerEmail: `${uniqueName("snapshot")}@example.com`,
        items: [
          {
            productId: product.id,
            quantity: 1,
            cakeConfig: {
              size: "MEDIUM",
              flavorId: "flavor-chocolate",
              colorId: "color-red",
              message: "Happy Birthday",
              messageColorId: "color-black",
            },
          },
        ],
      });

    expect(createRes.status).toBe(201);
    const orderId = createRes.body.id as number;
    const originalItemPrice = createRes.body.items[0].price as number;
    expect(Number(originalItemPrice)).toBeCloseTo(55);

    // Admin edits the product's cake config afterwards: drops "Chocolate"
    // from the allowed flavors and changes the size price.
    const patchRes = await request(app)
      .patch(`/internal/cake-config/${product.id}`)
      .set(bearer(adminToken))
      .send({ flavor: [flavorOption("Vanilla")], mediumPrice: 80 });

    expect(patchRes.status).toBe(200);

    const getRes = await request(app)
      .get(`/internal/orders/${orderId}`)
      .set(bearer(adminToken));

    expect(getRes.status).toBe(200);
    const item = getRes.body.items[0];

    // Snapshot (with all translations) must be untouched by the later product edit.
    expect(item.cakeConfig.flavor).toEqual(flavorOption("Chocolate"));
    expect(item.cakeConfig.color).toEqual(colorOption("Red", "#FF0000"));
    expect(item.cakeConfig.messageColor).toEqual(colorOption("Black", "#000000"));
    expect(Number(item.price)).toBeCloseTo(Number(originalItemPrice));
    expect(Number(item.price)).not.toBeCloseTo(80);
  });

  it("rejects a new order that requests a flavor no longer allowed by the product's current CakeConfig", async () => {
    const category = await createCategory({ requiresCakeOptions: true });
    const product = await createProduct(category.id, 20);
    await createCakeConfigFor(product.id, { flavor: [flavorOption("Vanilla")] });

    const res = await request(app)
      .post("/orders")
      .send({
        customerName: "Invalid Flavor Test",
        customerEmail: `${uniqueName("badflavor")}@example.com`,
        items: [
          {
            productId: product.id,
            quantity: 1,
            cakeConfig: {
              size: "SMALL",
              flavorId: "flavor-chocolate",
              colorId: "color-red",
            },
          },
        ],
      });

    expect(res.status).toBe(400);
  });
});
