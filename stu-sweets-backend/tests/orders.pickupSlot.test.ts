import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { createCategory, createProduct, setBakerySettings, daysFromNowIso, uniqueName } from "./helpers/fixtures.js";

describe("pickup slot requirements on order creation", () => {
  beforeAll(async () => {
    // BakerySettings is a global singleton (id: 1) — pin it to known values so
    // capacity/prep-day assertions below are deterministic regardless of what
    // other environments have configured.
    await setBakerySettings({ defaultDailyCakeCapacity: 3, minPreparationDays: 2 });
  });

  it("requires a pickupDate when the category needs a pickup slot", async () => {
    const category = await createCategory({ requiresPickupSlot: true });
    const product = await createProduct(category.id, 15);

    const res = await request(app)
      .post("/orders")
      .send({
        customerName: "No Pickup Date",
        customerEmail: `${uniqueName("nopickup")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/pickup date is required/i);
  });

  it("does not require a pickupDate for a category that doesn't need one", async () => {
    const category = await createCategory({ requiresPickupSlot: false });
    const product = await createProduct(category.id, 15);

    const res = await request(app)
      .post("/orders")
      .send({
        customerName: "No Pickup Needed",
        customerEmail: `${uniqueName("nopickupneeded")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
      });

    expect(res.status).toBe(201);
  });

  it("accepts a valid pickupDate within capacity", async () => {
    const category = await createCategory({ requiresPickupSlot: true });
    const product = await createProduct(category.id, 15);

    const res = await request(app)
      .post("/orders")
      .send({
        customerName: "Valid Pickup",
        customerEmail: `${uniqueName("validpickup")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
        pickupDate: daysFromNowIso(10),
      });

    expect(res.status).toBe(201);
    expect(res.body.pickupSlot).toBeTruthy();
  });

  it("rejects a pickup date sooner than minPreparationDays with a 400", async () => {
    const category = await createCategory({ requiresPickupSlot: true });
    const product = await createProduct(category.id, 15);

    const res = await request(app)
      .post("/orders")
      .send({
        customerName: "Too Soon",
        customerEmail: `${uniqueName("toosoon")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
        pickupDate: daysFromNowIso(1), // minPreparationDays is 2
      });

    expect(res.status).toBe(400);
  });

  it("rejects an order once the day's pickup capacity is full, with a 400", async () => {
    const category = await createCategory({ requiresPickupSlot: true });
    const product = await createProduct(category.id, 15);
    const pickupDate = daysFromNowIso(20);

    // capacity is 3 (see beforeAll) — first order takes all of it.
    const first = await request(app)
      .post("/orders")
      .send({
        customerName: "Fills Capacity",
        customerEmail: `${uniqueName("fills")}@example.com`,
        items: [{ productId: product.id, quantity: 3 }],
        pickupDate,
      });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/orders")
      .send({
        customerName: "Over Capacity",
        customerEmail: `${uniqueName("over")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
        pickupDate,
      });

    expect(second.status).toBe(400);
  });
});
