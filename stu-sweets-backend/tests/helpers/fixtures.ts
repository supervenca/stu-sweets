import prisma from "../../src/prisma/client.js";

export function uniqueName(base: string) {
  return `${base}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export async function createCategory(overrides: {
  requiresPickupSlot?: boolean;
  requiresCakeOptions?: boolean;
} = {}) {
  return prisma.category.create({
    data: {
      name: uniqueName("category"),
      requiresCakeOptions: overrides.requiresCakeOptions ?? false,
      requiresPickupSlot: overrides.requiresPickupSlot ?? false,
    },
  });
}

export async function createProduct(categoryId: number, price = 20) {
  return prisma.product.create({
    data: {
      name: uniqueName("product"),
      price,
      categoryId,
    },
  });
}

export async function createCakeConfigFor(
  productId: number,
  overrides: Partial<{
    flavor: string[];
    color: string[];
    messageColor: string[];
    smallMultiplier: number;
    mediumMultiplier: number;
    largeMultiplier: number;
  }> = {}
) {
  return prisma.cakeConfig.create({
    data: {
      productId,
      flavor: overrides.flavor ?? ["Chocolate", "Vanilla"],
      color: overrides.color ?? ["Red", "White"],
      messageColor: overrides.messageColor ?? ["Black"],
      smallMultiplier: overrides.smallMultiplier ?? 1,
      mediumMultiplier: overrides.mediumMultiplier ?? 1.5,
      largeMultiplier: overrides.largeMultiplier ?? 2,
    },
  });
}

export async function setBakerySettings(data: {
  defaultDailyCakeCapacity?: number;
  minPreparationDays?: number;
}) {
  return prisma.bakerySettings.upsert({
    where: { id: 1 },
    update: data,
    create: {
      id: 1,
      defaultDailyCakeCapacity: data.defaultDailyCakeCapacity ?? 10,
      minPreparationDays: data.minPreparationDays ?? 2,
    },
  });
}

export function daysFromNowIso(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}
