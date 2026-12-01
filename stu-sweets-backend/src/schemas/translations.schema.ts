import { z } from "zod";

// Translatable fields are stored as one column per storefront language:
// nameBg / nameEn / nameRu (see ARCHITECTURE.md → "Translations (BG/EN/RU)").

const requiredText = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();

// All three translations are required.
export const localizedNameShape = (max: number) => ({
  nameBg: requiredText(max),
  nameEn: requiredText(max),
  nameRu: requiredText(max),
});

export const localizedDescriptionShape = (max: number) => ({
  descriptionBg: optionalText(max),
  descriptionEn: optionalText(max),
  descriptionRu: optionalText(max),
});
