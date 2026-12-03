// Cake size codes stay SMALL/MEDIUM/LARGE/XL in the API and DB; the admin shows
// them the way the bakery names them.
export type CakeSize = "SMALL" | "MEDIUM" | "LARGE" | "XL";

export type CakeSizePriceField = "smallPrice" | "mediumPrice" | "largePrice" | "xlPrice";

export const CAKE_SIZES: { size: CakeSize; label: string; priceField: CakeSizePriceField }[] = [
  { size: "SMALL", label: "Bento", priceField: "smallPrice" },
  { size: "MEDIUM", label: "8–10 pieces", priceField: "mediumPrice" },
  { size: "LARGE", label: "16 pieces", priceField: "largePrice" },
  { size: "XL", label: "22 pieces", priceField: "xlPrice" },
];

export const cakeSizeLabel = (size?: string | null) =>
  CAKE_SIZES.find((s) => s.size === size)?.label ?? size ?? "—";

// The API returns Decimal prices as strings ("55" / "55.5") or null.
export const toPrice = (value: unknown): number | null =>
  value === null || value === undefined || value === "" ? null : Number(value);
