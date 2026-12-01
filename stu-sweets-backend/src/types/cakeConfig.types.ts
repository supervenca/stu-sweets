import { z } from "zod";
import { createCakeConfigSchema, updateCakeConfigSchema } from "../schemas/cakeConfig.schema.js";

// Shape of one element in CakeConfig.flavor (JSON column) and of the
// OrderItemCakeConfig.flavor snapshot. `id` is stable across edits — orders
// reference options by it.
export type CakeFlavorOption = {
  id: string;
  nameBg: string;
  nameEn: string;
  nameRu: string;
};

// Element of CakeConfig.color / CakeConfig.messageColor (+ order snapshots).
// `hex` (#RRGGBB) is used for the color swatch on the storefront.
export type CakeColorOption = CakeFlavorOption & {
  hex: string;
};

export type UpdateCakeConfigDto = z.infer<typeof updateCakeConfigSchema>;

export type CreateCakeConfigDto = z.infer<typeof createCakeConfigSchema> & {
  productId: number;
};
