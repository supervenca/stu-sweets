import { z } from "zod";

export const createSubCategorySchema = z
  .object({
    name: z.string().trim().min(1),
    categoryId: z.number().int().positive(),
  })
  .strict();

export const updateSubCategorySchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    categoryId: z.number().int().positive().optional(),
  })
  .strict();
