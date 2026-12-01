import { Router } from "express";
import {
  getAllProductsInternalController,
  getProductByIdInternalController,
  createProductController,
  updateProductController,
  deleteProductController,
  addProductImagesController,
  deleteProductImageController,
  moveProductImageUpController,
  moveProductImageDownController,
  restoreProductController,
  archiveProductController,
} from "../controllers/product.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/file.middleware.js";

const router = Router();
router.use(authMiddleware);

router.get("/", getAllProductsInternalController);
router.get("/:id", getProductByIdInternalController);
router.post("/", createProductController);
router.patch("/:id", updateProductController);
router.delete("/:id", deleteProductController);
router.post("/:id/archive", archiveProductController);
router.post("/:id/restore", restoreProductController);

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
