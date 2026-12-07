import { randomUUID } from "node:crypto";
import { Prisma, type CakeConfig } from "@prisma/client";
import prisma from "../prisma/client.js";
import { CreateCakeConfigDto, UpdateCakeConfigDto } from "../types/cakeConfig.types.js";
import { HttpError } from "../utils/httpError.js";
import { CAKE_SIZE_PRICE_FIELD, minCakeSizePrice } from "../utils/cakeSize.js";

// New options come without an id — give them one; existing ones keep theirs,
// so orders that reference an option by id keep resolving after edits.
function withIds<T extends { id?: string }>(options: T[]): Prisma.InputJsonValue {
  return options.map((o) => ({ ...o, id: o.id ?? randomUUID() }));
}

function hasOptions(list: Prisma.JsonValue) {
  return Array.isArray(list) && list.length > 0;
}

// For a configured cake, Product.price is the catalog "from" price = its cheapest
// size. It's derived here on every save, never edited by hand (see updateProduct).
async function syncFromPrice(tx: Prisma.TransactionClient, config: CakeConfig) {
  const fromPrice = minCakeSizePrice(config);
  if (fromPrice === null) return; // schema/service guarantee at least one size
  await tx.product.update({
    where: { id: config.productId },
    data: { price: fromPrice },
  });
}

export async function getCakeConfig(
  productId: number
) {
  return prisma.cakeConfig.findUnique({
    where: {
      productId,
    },
  });
}

export async function createCakeConfig(
  data: CreateCakeConfigDto
) {
  const product = await prisma.product.findUnique({
    where: { id: data.productId },
    include: { category: true },
  });

  if (!product) {
    throw new HttpError(404, "Product not found");
  }

  if (!product.category?.requiresCakeOptions) {
    throw new HttpError(
      400,
      "This product's category does not support cake configuration"
    );
  }

  const existing = await prisma.cakeConfig.findUnique({
    where: { productId: data.productId },
  });

  if (existing) {
    throw new HttpError(409, "CakeConfig already exists for product");
  }

  return prisma.$transaction(async (tx) => {
    const created = await tx.cakeConfig.create({
      data: {
        productId: data.productId,
        flavor: withIds(data.flavor),
        color: withIds(data.color),
        messageColor: withIds(data.messageColor),

        smallPrice: data.smallPrice ?? null,
        mediumPrice: data.mediumPrice ?? null,
        largePrice: data.largePrice ?? null,
        xlPrice: data.xlPrice ?? null,
      },
    });
    await syncFromPrice(tx, created);
    return created;
  });
}

export async function updateCakeConfig(productId: number, data: UpdateCakeConfigDto) {
  const config = await prisma.cakeConfig.findUnique({
    where: { productId },
  });

  if (!config) {
    throw new HttpError(404, "CakeConfig not found");
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { category: true },
  });

  if (!product?.category?.requiresCakeOptions) {
    throw new HttpError(
      400,
      "This product's category does not support cake configuration"
    );
  }

  // undefined = keep the stored price, null = size no longer offered
  const prices = Object.values(CAKE_SIZE_PRICE_FIELD).map((field) =>
    data[field] !== undefined ? data[field] : config[field]
  );
  if (prices.every((p) => p == null)) {
    throw new HttpError(400, "Set a price for at least one cake size");
  }

  // configs saved before flavors/colors became required may have empty lists —
  // an update that doesn't send them must not keep the cake unorderable silently
  if (!data.flavor && !hasOptions(config.flavor)) {
    throw new HttpError(400, "Add at least one flavor");
  }
  if (!data.color && !hasOptions(config.color)) {
    throw new HttpError(400, "Add at least one color");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.cakeConfig.update({
      where: { productId },
      data: {
        ...(data.flavor && { flavor: withIds(data.flavor) }),
        ...(data.color && { color: withIds(data.color) }),
        ...(data.messageColor && { messageColor: withIds(data.messageColor) }),

        ...(data.smallPrice !== undefined && { smallPrice: data.smallPrice }),
        ...(data.mediumPrice !== undefined && { mediumPrice: data.mediumPrice }),
        ...(data.largePrice !== undefined && { largePrice: data.largePrice }),
        ...(data.xlPrice !== undefined && { xlPrice: data.xlPrice }),
      },
    });
    await syncFromPrice(tx, updated);
    return updated;
  });
}

export async function deleteCakeConfig(productId: number) {
  const config = await prisma.cakeConfig.findUnique({
    where: { productId },
  });

  if (!config) {
    throw new HttpError(404, "CakeConfig not found");
  }

  return prisma.cakeConfig.delete({
    where: { productId },
  });
}