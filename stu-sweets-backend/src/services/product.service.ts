import { Prisma } from "@prisma/client";
import prisma from "../prisma/client.js";
import { CreateProductDto, UpdateProductDto } from "../types/product.types.js";
import { HttpError } from "../utils/httpError.js";
import { Decimal } from "@prisma/client/runtime/library.js";
import { diskStorage } from "./file.storage.js";
import { uploadFile } from "./file.service.js";

const productInclude = {
  category: true,
  subCategory: true,
  images: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.ProductInclude;

// Admin also needs to know whether a cake already has sizes configured
// (its price is then derived from them and read-only).
const productInternalInclude = {
  ...productInclude,
  // flavor/color let the admin flag cakes that can't be ordered yet (no options to pick)
  cakeConfig: { select: { id: true, flavor: true, color: true } },
} satisfies Prisma.ProductInclude;

// Storefront: only products that are on sale (not archived).
export async function getAllProducts() {
  return prisma.product.findMany({
    where: { archivedAt: null },
    include: productInclude,
  });
}

export async function getProductById(id: number) {
  return prisma.product.findFirst({
    where: { id, archivedAt: null },
    include: productInclude,
  });
}

// Admin: active products by default, or only the archived ones.
export async function getAllProductsInternal(archived: boolean) {
  return prisma.product.findMany({
    where: { archivedAt: archived ? { not: null } : null },
    include: productInternalInclude,
    orderBy: archived ? { archivedAt: "desc" } : { id: "asc" },
  });
}

// Admin: any product, archived included.
export async function getProductByIdInternal(id: number) {
  return prisma.product.findUnique({
    where: { id },
    include: productInternalInclude,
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
      ...data,
      price: new Decimal(data.price),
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

  if (data.price !== undefined) {
    const current = await prisma.product.findUnique({
      where: { id },
      include: { cakeConfig: { select: { id: true } }, category: true },
    });
    if (!current) {
      throw new HttpError(404, "Product not found");
    }
    // A configured cake stays configured unless this PATCH moves it to a
    // category without cake options (its config is then deleted below).
    const staysConfiguredCake =
      !!current.cakeConfig &&
      (data.categoryId === undefined || !!newCategory?.requiresCakeOptions);
    if (staysConfiguredCake && Number(current.price) !== data.price) {
      throw new HttpError(
        400,
        "This cake's price comes from its size prices — change them in the cake configuration"
      );
    }
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      // категория сменилась на не поддерживающую cake-опции (или снята) — конфиг больше не актуален;
      // удаляем до update, чтобы в ответе уже не было cakeConfig
      if (data.categoryId !== undefined && !newCategory?.requiresCakeOptions) {
        await tx.cakeConfig.deleteMany({ where: { productId: id } });
      }

      return tx.product.update({
        where: { id },
        // схема zod строгая (.strict()) — в data только разрешённые поля; undefined Prisma пропускает
        data: {
          ...data,
          ...(data.price !== undefined && { price: new Decimal(data.price) }),
        },
        include: productInternalInclude,
      });
    });

    return updated;
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Product not found");
    }
    throw e;
  }
}

// Only a product that was never ordered can be deleted — order items keep just
// the price, so past orders and invoices read the name/images from the product.
// To take an ordered product off the storefront, archive it instead.
export async function deleteProduct(id: number) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  const orderItemsCount = await prisma.orderItem.count({
    where: { productId: id },
  });

  if (orderItemsCount > 0) {
    throw new HttpError(
      409,
      "Cannot delete product: it has already been ordered. Archive it instead to remove it from the storefront"
    );
  }

  const images = await prisma.productImage.findMany({ where: { productId: id } });

  try {
    await prisma.$transaction(async (tx) => {
      await tx.cakeConfig.deleteMany({ where: { productId: id } });
      await tx.product.delete({ where: { id } });
    });
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Product not found");
    }
    throw e;
  }

  // image rows go with the product (onDelete: Cascade); remove the files too
  await Promise.all(images.map((img) => diskStorage.delete(img.imageUrl)));
}

// Hides the product from the storefront (and bestsellers/recommendations)
// while keeping it for existing orders. Works for any product, ordered or not.
export async function archiveProduct(id: number) {
  try {
    return await prisma.product.update({
      where: { id },
      data: {
        archivedAt: new Date(),
        isBestseller: false,
        isCartRecommendation: false,
      },
      include: productInternalInclude,
    });
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Product not found");
    }
    throw e;
  }
}

export async function restoreProduct(id: number) {
  try {
    return await prisma.product.update({
      where: { id },
      data: { archivedAt: null },
      include: productInternalInclude,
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

  return getProductByIdInternal(productId);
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

  return getProductByIdInternal(productId);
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

  return getProductByIdInternal(productId);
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

  return getProductByIdInternal(productId);
}