import { z } from "zod";
import { localizedNameShape } from "./translations.schema.js";

export const createSubCategorySchema = z
  .object({
    ...localizedNameShape(100),
    categoryId: z.number().int().positive(),
  })
  .strict();

export const updateSubCategorySchema = z
  .object({
    ...localizedNameShape(100),
    categoryId: z.number().int().positive(),
  })
  .partial()
  .strict();
