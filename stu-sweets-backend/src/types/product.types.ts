import { z } from "zod";
import { createProductSchema, updateProductSchema } from "../schemas/product.schema.js";

export type CreateProductDto = z.infer<typeof createProductSchema>;
export type UpdateProductDto = z.infer<typeof updateProductSchema>;
