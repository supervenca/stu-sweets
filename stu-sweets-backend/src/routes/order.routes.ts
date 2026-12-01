import { Router } from "express";
import {
  createOrderController,
  getOrderByPublicTokenController,
} from "../controllers/order.controller.js";
import { orderRateLimiter } from "../middlewares/rateLimit.middleware.js";

// Public routes (storefront)
const router = Router();

router.get("/:token", getOrderByPublicTokenController);
router.post("/", orderRateLimiter, createOrderController);

export default router;
