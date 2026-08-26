import prisma from "../prisma/client.js";
import { CreateProductDto, UpdateProductDto } from "../types/product.types.js";
import { HttpError } from "../utils/httpError.js";
import { Decimal } from "@prisma/client/runtime/library.js";
import { diskStorage } from "./file.storage.js";
import { uploadFile } from "./file.service.js";

export async function getAllProducts() {
  return prisma.product.findMany({
  include: {
    category: true,
    subCategory: true,
    images: { orderBy: { sortOrder: "asc" } }
  }
  });
}

export async function getProductById(id: number) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      subCategory: true,
      images: { orderBy: { sortOrder: "asc" } }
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
      include: {
        category: true,
        subCategory: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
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

export async function addProductImages(
  productId: number,
  files: Express.Multer.File[]
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  const lastImage = await prisma.productImage.findFirst({
    where: { productId },
    orderBy: { sortOrder: "desc" },
  });

  let nextSortOrder = (lastImage?.sortOrder ?? 0) + 1;

  for (const file of files) {
    const uploaded = await uploadFile(file, "product");

    await prisma.productImage.create({
      data: {
        productId,
        imageUrl: uploaded.url,
        sortOrder: nextSortOrder++,
      },
    });
  }

  return getProductById(productId);
}

export async function deleteProductImage(
  productId: number,
  imageId: number
) {
  const image = await prisma.productImage.findFirst({
    where: { id: imageId, productId },
  });

  if (!image) {
    throw new HttpError(404, "Image not found");
  }

  await diskStorage.delete(image.imageUrl);
  await prisma.productImage.delete({ where: { id: imageId } });

  // пересобираем порядок
  const images = await prisma.productImage.findMany({
    where: { productId },
    orderBy: { sortOrder: "asc" },
  });

  await Promise.all(
    images.map((img, index) =>
      prisma.productImage.update({
        where: { id: img.id },
        data: { sortOrder: index + 1 },
      })
    )
  );

  return getProductById(productId);
}

export async function moveProductImageUp(
  productId: number,
  imageId: number
) {
  const image = await prisma.productImage.findFirst({
    where: { id: imageId, productId },
  });
  if (!image) throw new HttpError(404, "Image not found");

  const prev = await prisma.productImage.findFirst({
    where: { productId, sortOrder: { lt: image.sortOrder } },
    orderBy: { sortOrder: "desc" },
  });

  if (prev) {
    await prisma.$transaction([
      prisma.productImage.update({
        where: { id: image.id },
        data: { sortOrder: prev.sortOrder },
      }),
      prisma.productImage.update({
        where: { id: prev.id },
        data: { sortOrder: image.sortOrder },
      }),
    ]);
  }

  return getProductById(productId);
}

export async function moveProductImageDown(
  productId: number,
  imageId: number
) {
  const image = await prisma.productImage.findFirst({
    where: { id: imageId, productId },
  });
  if (!image) throw new HttpError(404, "Image not found");

  const next = await prisma.productImage.findFirst({
    where: { productId, sortOrder: { gt: image.sortOrder } },
    orderBy: { sortOrder: "asc" },
  });

  if (next) {
    await prisma.$transaction([
      prisma.productImage.update({
        where: { id: image.id },
        data: { sortOrder: next.sortOrder },
      }),
      prisma.productImage.update({
        where: { id: next.id },
        data: { sortOrder: image.sortOrder },
      }),
    ]);
  }

  return getProductById(productId);
}