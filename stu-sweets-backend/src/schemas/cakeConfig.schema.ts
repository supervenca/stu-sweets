import { z } from "zod";
import { localizedNameShape } from "./translations.schema.js";

// `id` is omitted for newly added options (the server assigns one) and sent
// back unchanged for existing ones, so orders referencing them stay valid.
const flavorOptionSchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    ...localizedNameShape(50),
  })
  .strict();

const colorOptionSchema = flavorOptionSchema
  .extend({
    hex: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a hex value like #A1B2C3")
      .transform((v) => v.toUpperCase()),
  })
  .strict();

function optionList<T extends z.ZodType<{ id?: string }>>(item: T) {
  return z.array(item).refine(
    (list) => {
      const ids = list.map((o) => o.id).filter((id) => id !== undefined);
      return new Set(ids).size === ids.length;
    },
    { message: "Option ids must be unique" }
  );
}

// Price of the whole cake per size, EUR. null/omitted = size not offered.
const sizePrice = z.number().positive().max(100000).nullable().optional();

const sizePricesShape = {
  smallPrice: sizePrice,
  mediumPrice: sizePrice,
  largePrice: sizePrice,
  xlPrice: sizePrice,
};

const hasAnySizePrice = (d: Partial<Record<keyof typeof sizePricesShape, number | null>>) =>
  Object.keys(sizePricesShape).some((k) => d[k as keyof typeof sizePricesShape] != null);

// A cake must offer at least one flavor and one color — the customer always
// picks them, even when there's a single option. Message colors stay optional.
const NEED_FLAVOR = "Add at least one flavor";
const NEED_COLOR = "Add at least one color";

export const createCakeConfigSchema = z
  .object({
    flavor: optionList(flavorOptionSchema).refine((l) => l.length > 0, NEED_FLAVOR),
    color: optionList(colorOptionSchema).refine((l) => l.length > 0, NEED_COLOR),
    messageColor: optionList(colorOptionSchema).default([]),
    ...sizePricesShape,
  })
  .refine(hasAnySizePrice, {
    message: "Set a price for at least one cake size",
    path: ["smallPrice"],
  });

// "At least one size" for updates is checked in the service against the stored config.
export const updateCakeConfigSchema = z.object({
  flavor: optionList(flavorOptionSchema).refine((l) => l.length > 0, NEED_FLAVOR).optional(),
  color: optionList(colorOptionSchema).refine((l) => l.length > 0, NEED_COLOR).optional(),
  messageColor: optionList(colorOptionSchema).optional(),
  ...sizePricesShape,
});
