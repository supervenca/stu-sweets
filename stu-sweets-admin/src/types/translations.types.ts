// Translatable fields come from the API as one property per storefront
// language: nameBg / nameEn / nameRu (see ARCHITECTURE.md → "Translations").
export type LocalizedName = {
  nameBg: string;
  nameEn: string;
  nameRu: string;
};

export type LocalizedDescription = {
  descriptionBg: string | null;
  descriptionEn: string | null;
  descriptionRu: string | null;
};
