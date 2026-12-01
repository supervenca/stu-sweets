import { z } from "zod";
import { localizedDescriptionShape, localizedNameShape } from "./translations.schema.js";

// Схема для создания продукта
export const createProductSchema = z.object({
  ...localizedNameShape(100),
  ...localizedDescriptionShape(500),
  price: z.number().positive(),
  categoryId: z.coerce.number().int().positive().optional().nullable(),
  subCategoryId: z.coerce.number().int().positive().optional().nullable()
}).strict();

// Схема для обновления продукта
export const updateProductSchema = z.object({
  ...localizedNameShape(100),
  ...localizedDescriptionShape(500),
  price: z.number().positive(),
  categoryId: z.coerce.number().int().positive().nullable(),
  subCategoryId: z.coerce.number().int().positive().nullable(),
  isBestseller: z.boolean(),
  isCartRecommendation: z.boolean()
}).partial().strict();
