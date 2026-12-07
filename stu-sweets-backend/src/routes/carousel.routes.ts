import { Router } from "express";
import { getActiveSlidesController } from "../controllers/carousel.controller.js";

const router = Router();


router.get("/", getActiveSlidesController);

export default router;