import rateLimit, { type Options } from "express-rate-limit";
import type { Request, Response } from "express";

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const email = typeof req.body?.email === "string" ? req.body.email.toLowerCase() : "";
    return `${req.ip}:${email}`;
  },
  handler: (_req, res) => {
    res.status(429).json({ error: "Too many login attempts, please try again later" });
  },
});

// Public POST /orders: limits fake-order spam from a single IP (keyed by
// req.ip — see "trust proxy" in app.ts). Only successfully created orders
// count, so a customer fixing validation errors in the form isn't locked out.
const orderRateLimitOptions = {
  windowMs: 60 * 60 * 1000, // 1 час
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({ error: "Too many orders, please try again later" });
  },
} satisfies Partial<Options>;

// Separate instance (own in-memory counter) — used by tests to check the limits.
export const createOrderRateLimiter = () => rateLimit(orderRateLimitOptions);

// The test suite places many orders from one IP, so the limiter is off there.
export const orderRateLimiter = rateLimit({
  ...orderRateLimitOptions,
  skip: () => process.env.NODE_ENV === "test",
});
