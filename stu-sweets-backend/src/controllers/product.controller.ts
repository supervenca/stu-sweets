import type { Request, Response } from "express";
import {
  getAllProducts,
  getProductById,
  getAllProductsInternal,
  getProductByIdInternal,
  restoreProduct,
  archiveProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImages,
  deleteProductImage,
  moveProductImageUp,
  moveProductImageDown,
} from "../services/product.service.js";

import {
  createProductSchema,
  updateProductSchema,
} from "../schemas/product.schema.js";

import { HttpError } from "../utils/httpError.js";
import { parseId } from "../utils/parseId.js";


// PUBLIC

export async function getAllProductsPublicController(
  req: Request,
  res: Response
) {
  const products = await getAllProducts();
  return res.json(products);
}

export async function getProductByIdPublicController(
  req: Request,
  res: Response
) {
  const id = parseId(req.params.id, "product id");

  const product = await getProductById(id);
  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  return res.json(product);
}

// ADMIN CRUD

// GET /internal/products — active products; ?archived=true — archived ones only
export async function getAllProductsInternalController(
  req: Request,
  res: Response
) {
  const products = await getAllProductsInternal(req.query.archived === "true");
  return res.json(products);
}

export async function getProductByIdInternalController(
  req: Request,
  res: Response
) {
  const id = parseId(req.params.id, "product id");

  const product = await getProductByIdInternal(id);
  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  return res.json(product);
}

export async function createProductController(
  req: Request,
  res: Response
) {
  const data = createProductSchema.parse(req.body);

  const product = await createProduct(data);

  return res.status(201).json(product);
}

export async function updateProductController(
  req: Request,
  res: Response
) {
  const id = parseId(req.params.id, "product id");

  const data = updateProductSchema.parse(req.body);

  const updated = await updateProduct(id, data);

  if (!updated) {
    throw new HttpError(404, "Product not found");
  }

  return res.json(updated);
}

export async function deleteProductController(
  req: Request,
  res: Response
) {
  const id = parseId(req.params.id, "product id");

  await deleteProduct(id);

  return res.json({ success: true });
}

export async function archiveProductController(
  req: Request,
  res: Response
) {
  const id = parseId(req.params.id, "product id");

  const product = await archiveProduct(id);

  return res.json(product);
}

export async function restoreProductController(
  req: Request,
  res: Response
) {
  const id = parseId(req.params.id, "product id");

  const product = await restoreProduct(id);

  return res.json(product);
}

// IMAGE HANDLING

export async function addProductImagesController(
  req: Request,
  res: Response
) {
  const productId = parseId(req.params.id, "product id");

  const files = req.files as Express.Multer.File[] | undefined;

  if (!files || files.length === 0) {
    throw new HttpError(400, "At least one image file is required");
  }

  const product = await addProductImages(productId, files);

  return res.json(product);
}

export async function deleteProductImageController(
  req: Request,
  res: Response
) {
  const productId = parseId(req.params.id, "product id");
  const imageId = parseId(req.params.imageId, "image id");

  const product = await deleteProductImage(productId, imageId);

  return res.json(product);
}

export async function moveProductImageUpController(
  req: Request,
  res: Response
) {
  const productId = parseId(req.params.id, "product id");
  const imageId = parseId(req.params.imageId, "image id");

  const product = await moveProductImageUp(productId, imageId);

  return res.json(product);
}

export async function moveProductImageDownController(
  req: Request,
  res: Response
) {
  const productId = parseId(req.params.id, "product id");
  const imageId = parseId(req.params.imageId, "image id");

  const product = await moveProductImageDown(productId, imageId);

  return res.json(product);
}