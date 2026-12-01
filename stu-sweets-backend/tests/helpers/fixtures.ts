import prisma from "../../src/prisma/client.js";
import type { CakeColorOption, CakeFlavorOption } from "../../src/types/cakeConfig.types.js";

export function uniqueName(base: string) {
  return `${base}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export async function createCategory(overrides: {
  requiresPickupSlot?: boolean;
  requiresCakeOptions?: boolean;
} = {}) {
  const name = uniqueName("category");
  return prisma.category.create({
    data: {
      nameBg: `${name}-bg`,
      nameEn: `${name}-en`,
      nameRu: `${name}-ru`,
      requiresCakeOptions: overrides.requiresCakeOptions ?? false,
      requiresPickupSlot: overrides.requiresPickupSlot ?? false,
    },
  });
}

export async function createProduct(categoryId: number, price = 20) {
  const name = uniqueName("product");
  return prisma.product.create({
    data: {
      nameBg: `${name}-bg`,
      nameEn: `${name}-en`,
      nameRu: `${name}-ru`,
      price,
      categoryId,
    },
  });
}

// Cake options with predictable ids, e.g. flavorOption("Chocolate").id === "flavor-chocolate"
export function flavorOption(name: string): CakeFlavorOption {
  return {
    id: `flavor-${name.toLowerCase()}`,
    nameBg: `${name} (bg)`,
    nameEn: name,
    nameRu: `${name} (ru)`,
  };
}

export function colorOption(name: string, hex: string): CakeColorOption {
  return {
    id: `color-${name.toLowerCase()}`,
    nameBg: `${name} (bg)`,
    nameEn: name,
    nameRu: `${name} (ru)`,
    hex,
  };
}

export async function createCakeConfigFor(
  productId: number,
  overrides: Partial<{
    flavor: CakeFlavorOption[];
    color: CakeColorOption[];
    messageColor: CakeColorOption[];
    smallMultiplier: number;
    mediumMultiplier: number;
    largeMultiplier: number;
  }> = {}
) {
  return prisma.cakeConfig.create({
    data: {
      productId,
      flavor: overrides.flavor ?? [flavorOption("Chocolate"), flavorOption("Vanilla")],
      color: overrides.color ?? [colorOption("Red", "#FF0000"), colorOption("White", "#FFFFFF")],
      messageColor: overrides.messageColor ?? [colorOption("Black", "#000000")],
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
