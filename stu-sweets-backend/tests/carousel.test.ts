import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/prisma/client.js";
import { loginAsAdmin, bearer } from "./helpers/auth.js";
import { uniqueName } from "./helpers/fixtures.js";

describe("carousel slides: storefront vs admin", () => {
  let token: string;
  let activeId: number;
  let inactiveId: number;

  beforeAll(async () => {
    token = await loginAsAdmin();
    // rows only — no files are needed for listing
    activeId = (
      await prisma.carouselSlide.create({
        data: { imageUrl: `/uploads/carousel/${uniqueName("on")}.webp`, sortOrder: 1000, isActive: true },
      })
    ).id;
    inactiveId = (
      await prisma.carouselSlide.create({
        data: { imageUrl: `/uploads/carousel/${uniqueName("off")}.webp`, sortOrder: 1001, isActive: false },
      })
    ).id;
  });

  it("GET /carousel returns only active slides", async () => {
    const res = await request(app).get("/carousel");

    expect(res.status).toBe(200);
    const ids = res.body.map((s: { id: number }) => s.id);
    expect(ids).toContain(activeId);
    expect(ids).not.toContain(inactiveId);
    expect(res.body.every((s: { isActive: boolean }) => s.isActive)).toBe(true);
  });

  it("GET /internal/carousel returns all slides, including switched-off ones", async () => {
    const res = await request(app).get("/internal/carousel").set(bearer(token));

    expect(res.status).toBe(200);
    const ids = res.body.map((s: { id: number }) => s.id);
    expect(ids).toEqual(expect.arrayContaining([activeId, inactiveId]));
  });

  it("GET /internal/carousel requires admin auth", async () => {
    const res = await request(app).get("/internal/carousel");
    expect(res.status).toBe(401);
  });
});
