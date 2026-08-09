import prisma from "../prisma/client.js";
import { CreateCakeConfigDto, UpdateCakeConfigDto } from "../types/cakeConfig.types.js";
import { HttpError } from "../utils/httpError.js";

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
      flavor: data.flavor,
      color: data.color,
      messageColor: data.messageColor,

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
      ...(data.flavor && { flavor: data.flavor }),
      ...(data.color && { color: data.color }),
      ...(data.messageColor && { messageColor: data.messageColor }),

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