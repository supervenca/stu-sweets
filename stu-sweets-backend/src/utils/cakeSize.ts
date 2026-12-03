import type { CakeConfig, CakeSize } from "@prisma/client";

// Order matters: smallest to largest. Customer-facing names
// (SMALL = bento, MEDIUM = 8-10 pieces, LARGE = 16 pieces, XL = 22 pieces)
// are set in the admin/storefront, the API only uses these codes.
export const CAKE_SIZES = ["SMALL", "MEDIUM", "LARGE", "XL"] as const satisfies readonly CakeSize[];

export const CAKE_SIZE_PRICE_FIELD = {
  SMALL: "smallPrice",
  MEDIUM: "mediumPrice",
  LARGE: "largePrice",
  XL: "xlPrice",
} as const satisfies Record<CakeSize, keyof CakeConfig>;

export type CakeSizePriceField = (typeof CAKE_SIZE_PRICE_FIELD)[CakeSize];

// Price of the whole cake in this size, or null if the cake isn't offered in it.
export function cakeSizePrice(
  config: Pick<CakeConfig, CakeSizePriceField>,
  size: CakeSize
): number | null {
  const price = config[CAKE_SIZE_PRICE_FIELD[size]];
  return price == null ? null : Number(price);
}

// Catalog "from" price of a cake: the cheapest size it's offered in.
export function minCakeSizePrice(
  config: Pick<CakeConfig, CakeSizePriceField>
): number | null {
  const prices = CAKE_SIZES.map((size) => cakeSizePrice(config, size)).filter(
    (p): p is number => p !== null
  );
  return prices.length ? Math.min(...prices) : null;
}
