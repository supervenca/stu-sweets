import { Router } from "express";
import {
  loginController,
  logoutController,
  meController,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { loginRateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();

router.post("/login", loginRateLimiter, loginController);
router.post("/logout", authMiddleware, logoutController);
router.get("/me", authMiddleware, meController);

export default router;
