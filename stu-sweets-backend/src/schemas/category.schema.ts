import { z } from "zod";
import { localizedNameShape } from "./translations.schema.js";

export const createCategorySchema = z
  .object({
    ...localizedNameShape(100),
    requiresPickupSlot: z.boolean().optional(),
    requiresCakeOptions: z.boolean().optional(),
  })
  .strict();

export const updateCategorySchema = z
  .object({
    ...localizedNameShape(100),
    requiresPickupSlot: z.boolean(),
    requiresCakeOptions: z.boolean(),
  })
  .partial()
  .strict();
