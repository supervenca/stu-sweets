import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/prisma/client.js";
import { createCategory, createProduct, setBakerySettings, uniqueName } from "./helpers/fixtures.js";

// Calendar keys are the server's local midnight as an ISO date (tests run in UTC).
function dayKey(daysAhead: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split("T")[0];
}

type CalendarDay = { date: string; status: string; isAvailable: boolean; booked: number };

async function calendarDay(key: string): Promise<CalendarDay> {
  const res = await request(app).get("/pickup/calendar");
  expect(res.status).toBe(200);
  return res.body.find((d: CalendarDay) => d.date === key);
}

describe("GET /pickup/calendar isAvailable mirrors what POST /orders accepts", () => {
  beforeAll(async () => {
    await setBakerySettings({ defaultDailyCakeCapacity: 3, minPreparationDays: 2 });
  });

  it("a day inside the preparation window is not available, but its status stays for the admin", async () => {
    const day = await calendarDay(dayKey(1));

    expect(day.isAvailable).toBe(false);
    expect(day.status).not.toBe("UNAVAILABLE"); // not closed — just too soon to order
  });

  it("a free day after the preparation window is available", async () => {
    const key = dayKey(32);
    await prisma.pickupSlot.upsert({
      where: { date: new Date(key) },
      update: { isAvailable: true, maxCakeQuantity: null },
      create: { date: new Date(key) },
    });

    const day = await calendarDay(key);
    expect(day.status).toBe("AVAILABLE");
    expect(day.isAvailable).toBe(true);
  });

  it("a closed day is not available", async () => {
    const key = dayKey(31);
    await prisma.pickupSlot.upsert({
      where: { date: new Date(key) },
      update: { isAvailable: false },
      create: { date: new Date(key), isAvailable: false },
    });

    const day = await calendarDay(key);
    expect(day.status).toBe("UNAVAILABLE");
    expect(day.isAvailable).toBe(false);
  });

  it("a fully booked day is not available", async () => {
    const key = dayKey(30);
    await prisma.pickupSlot.upsert({
      where: { date: new Date(key) },
      update: { isAvailable: true, maxCakeQuantity: 1 },
      create: { date: new Date(key), maxCakeQuantity: 1 },
    });
    const category = await createCategory({ requiresPickupSlot: true });
    const product = await createProduct(category.id, 15);

    // fills the single place (on a re-run the day is already full and this gets a 400)
    await request(app)
      .post("/orders")
      .send({
        customerName: "Fills Day",
        customerEmail: `${uniqueName("fillsday")}@example.com`,
        items: [{ productId: product.id, quantity: 1 }],
        pickupDate: `${key}T00:00:00.000Z`,
        pickupTime: "14:00-15:00",
      });

    const day = await calendarDay(key);
    expect(day.status).toBe("FULL");
    expect(day.isAvailable).toBe(false);
  });
});
