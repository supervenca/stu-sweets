import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { createOrderRateLimiter } from "../src/middlewares/rateLimit.middleware.js";

// The real POST /orders limiter is disabled under NODE_ENV=test (the suite
// places many orders from one IP), so its configuration is exercised here on
// a throwaway app with a fresh limiter instance.
function makeApp() {
  const app = express();
  app.use(express.json());
  app.post("/orders", createOrderRateLimiter(), (req, res) => {
    if (req.body?.valid === false) {
      res.status(400).json({ error: "Validation failed" });
      return;
    }
    res.status(201).json({ ok: true });
  });
  return app;
}

describe("POST /orders rate limiter", () => {
  it("allows 5 orders per IP per hour, then responds 429", async () => {
    const app = makeApp();

    for (let i = 0; i < 5; i++) {
      const res = await request(app).post("/orders").send({});
      expect(res.status).toBe(201);
    }

    const blocked = await request(app).post("/orders").send({});
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toMatch(/too many orders/i);
  });

  it("does not count rejected (4xx) orders against the limit", async () => {
    const app = makeApp();

    for (let i = 0; i < 8; i++) {
      const res = await request(app).post("/orders").send({ valid: false });
      expect(res.status).toBe(400);
    }

    for (let i = 0; i < 5; i++) {
      const res = await request(app).post("/orders").send({});
      expect(res.status).toBe(201);
    }
  });
});
