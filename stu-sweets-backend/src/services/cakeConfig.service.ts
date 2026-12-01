import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import prisma from "../prisma/client.js";
import { CreateCakeConfigDto, UpdateCakeConfigDto } from "../types/cakeConfig.types.js";
import { HttpError } from "../utils/httpError.js";

// New options come without an id — give them one; existing ones keep theirs,
// so orders that reference an option by id keep resolving after edits.
function withIds<T extends { id?: string }>(options: T[]): Prisma.InputJsonValue {
  return options.map((o) => ({ ...o, id: o.id ?? randomUUID() }));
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

  return prisma.cakeConfig.create({
    data: {
      productId: data.productId,
      flavor: withIds(data.flavor),
      color: withIds(data.color),
      messageColor: withIds(data.messageColor),

      smallMultiplier: data.smallMultiplier ?? 1,
      mediumMultiplier: data.mediumMultiplier ?? 1.5,
      largeMultiplier: data.largeMultiplier ?? 2,
    }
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

  await prisma.cakeConfig.update({
    where: { productId },
    data: {
      ...(data.flavor && { flavor: withIds(data.flavor) }),
      ...(data.color && { color: withIds(data.color) }),
      ...(data.messageColor && { messageColor: withIds(data.messageColor) }),

      ...(data.smallMultiplier !== undefined && { smallMultiplier: data.smallMultiplier }),
      ...(data.mediumMultiplier !== undefined && { mediumMultiplier: data.mediumMultiplier }),
      ...(data.largeMultiplier !== undefined && { largeMultiplier: data.largeMultiplier }),
    },
  });

  return prisma.cakeConfig.findUnique({
    where: { productId },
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