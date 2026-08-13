import rateLimit from "express-rate-limit";
import type { Request } from "express";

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
