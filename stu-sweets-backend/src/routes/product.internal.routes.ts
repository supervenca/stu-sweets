import { Router } from "express";
import {
  getAllProductsPublicController,
  getProductByIdPublicController,
  createProductController,
  updateProductController,
  deleteProductController,
  addProductImagesController,
  deleteProductImageController,
  moveProductImageUpController,
  moveProductImageDownController,
} from "../controllers/product.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/file.middleware.js";

const router = Router();
router.use(authMiddleware);

router.get("/", getAllProductsPublicController);
router.get("/:id", getProductByIdPublicController);
router.post("/", createProductController);
router.patch("/:id", updateProductController);
router.delete("/:id", deleteProductController);

router.post(
  "/:id/images",
  upload.array("files", 10),
  addProductImagesController
);

router.delete(
  "/:id/images/:imageId",
  deleteProductImageController
);

router.post(
  "/:id/images/:imageId/move-up",
  moveProductImageUpController
);

router.post(
  "/:id/images/:imageId/move-down",
  moveProductImageDownController
);

export default router;
