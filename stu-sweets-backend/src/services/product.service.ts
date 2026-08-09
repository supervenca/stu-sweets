import prisma from "../prisma/client.js";
import { CreateProductDto, UpdateProductDto } from "../types/product.types.js";
import { FileType } from "../types/file.types.js";
import { HttpError } from "../utils/httpError.js";
import { Decimal } from "@prisma/client/runtime/library.js";
import { diskStorage } from "./file.storage.js";
import { uploadFile } from "./file.service.js";

export async function getAllProducts() {
  return prisma.product.findMany({
  include: {
    category: true,
    subCategory: true
  }
  });
}

export async function getProductById(id: number) {
  return prisma.product.findUnique({ 
    where: { id },
    include: {
      category: true, 
      subCategory: true
    }
   });
}

export async function createProduct(data: CreateProductDto) {

  if (data.categoryId != null) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new HttpError(400, "Invalid category");
    }
  }

  if (data.subCategoryId) {
    const subCategory = await prisma.subCategory.findUnique({
      where: { id: data.subCategoryId },
    });

    if (!subCategory || subCategory.categoryId !== data.categoryId) {
      throw new HttpError(400, "Invalid subcategory for selected category");
    }
  }
  return prisma.product.create({
    data: {
      name: data.name,
      description: data.description,
      price: new Decimal(data.price),
      categoryId: data.categoryId,
      subCategoryId: data.subCategoryId
    },
    include: { 
      category: true,
      subCategory: true
    },
  });
}

export async function updateProduct(id: number, data: UpdateProductDto) {

  let newCategory: { requiresCakeOptions: boolean } | null = null;

  if (data.categoryId != null) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new HttpError(400, "Invalid category");
    }
    newCategory = category;
  }

  if (data.subCategoryId) {
    const subCategory = await prisma.subCategory.findUnique({
      where: { id: data.subCategoryId },
    });

    // categoryId не передан в PATCH — сверяемся с текущей категорией товара, а не с undefined
    let effectiveCategoryId = data.categoryId;
    if (effectiveCategoryId === undefined) {
      const product = await prisma.product.findUnique({ where: { id } });
      if (!product) {
        throw new HttpError(404, "Product not found");
      }
      effectiveCategoryId = product.categoryId;
    }

    if (!subCategory || subCategory.categoryId !== effectiveCategoryId) {
      throw new HttpError(400, "Invalid subcategory for selected category");
    }
  }

  try {
    const updated = await prisma.product.update({
    where: { id },
    data: {
  ...(data.name !== undefined && {
    name: data.name,
  }),

  ...(data.description !== undefined && {
    description: data.description,
  }),

  ...(data.price !== undefined && {
    price: new Decimal(data.price),
  }),

  ...(data.categoryId !== undefined && {
    categoryId: data.categoryId,
  }),

  ...(data.subCategoryId !== undefined && {
    subCategoryId: data.subCategoryId,
  }),

  ...(data.isBestseller !== undefined && {
    isBestseller: data.isBestseller,
  }),

  ...(data.isCartRecommendation !== undefined && {
    isCartRecommendation: data.isCartRecommendation,
  }),
},
      include: { category: true, subCategory: true },
    });

    // категория сменилась на не поддерживающую cake-опции (или снята) — конфиг больше не актуален
    if (data.categoryId !== undefined && !newCategory?.requiresCakeOptions) {
      await prisma.cakeConfig.deleteMany({ where: { productId: id } });
    }

    return updated;
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Product not found");
    }
    throw e;
  }
}

export async function deleteProduct(id: number) {
  const orderItemsCount = await prisma.orderItem.count({
    where: { productId: id },
  });

  if (orderItemsCount > 0) {
    throw new HttpError(
      409,
      "Cannot delete product: it has already been ordered"
    );
  }

  try {
    return await prisma.$transaction(async (tx) => {
      await tx.cakeConfig.deleteMany({ where: { productId: id } });
      return tx.product.delete({ where: { id } });
    });
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Product not found");
    }
    throw e;
  }
}

//product images

export async function setProductImage(productId: number, url: string) {
  return prisma.product.update({
    where: { id: productId },
    data: { imageUrl: url },
  });
}

export async function replaceProductImage(
  productId: number,
  newFile: Express.Multer.File
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  const uploaded = await uploadFile(
    newFile,
    "product"
  );

  const updated = await setProductImage(
    productId,
    uploaded.url
  );

  if (product?.imageUrl) {
    await diskStorage.delete(product.imageUrl);
  }

  return updated;
}

export async function deleteProductImage(url: string) {
  await diskStorage.delete(url);
}

export async function removeProductImageURL(
  productId: number
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product?.imageUrl) return;

  await deleteProductImage(product.imageUrl);

  return prisma.product.update({
    where: { id: productId },
    data: {
      imageUrl: null,
    },
  });
}