import type { LocalizedDescription, LocalizedName } from "../../types/translations.types";
import type { CakeFlavorOption } from "../../types/cakeConfig.types";

export const LANGS = [
  { suffix: "Bg", label: "BG" },
  { suffix: "En", label: "EN" },
  { suffix: "Ru", label: "RU" },
] as const;

export const emptyName = (): LocalizedName => ({ nameBg: "", nameEn: "", nameRu: "" });

export const emptyDescription = (): LocalizedDescription => ({
  descriptionBg: "",
  descriptionEn: "",
  descriptionRu: "",
});

export const pickName = (e: LocalizedName): LocalizedName => ({
  nameBg: e.nameBg,
  nameEn: e.nameEn,
  nameRu: e.nameRu,
});

export const pickDescription = (e: Partial<LocalizedDescription>): LocalizedDescription => ({
  descriptionBg: e.descriptionBg ?? "",
  descriptionEn: e.descriptionEn ?? "",
  descriptionRu: e.descriptionRu ?? "",
});

export const trimName = (n: LocalizedName): LocalizedName => ({
  nameBg: n.nameBg.trim(),
  nameEn: n.nameEn.trim(),
  nameRu: n.nameRu.trim(),
});

export const trimDescription = (d: LocalizedDescription): LocalizedDescription => ({
  descriptionBg: d.descriptionBg?.trim() ?? "",
  descriptionEn: d.descriptionEn?.trim() ?? "",
  descriptionRu: d.descriptionRu?.trim() ?? "",
});

// All three translations are required by the API.
export const hasAllNames = (n: LocalizedName) =>
  Boolean(n.nameBg.trim() && n.nameEn.trim() && n.nameRu.trim());

// The admin UI is in English, so tables/selects show the EN name.
export const displayName = (e?: LocalizedName | null, fallback = "—") =>
  e?.nameEn || fallback;

// Cake options (flavors / colors): all three translations are required too.
export const optionsHaveAllNames = (options: CakeFlavorOption[]) =>
  options.every(hasAllNames);

export const trimOptions = <T extends CakeFlavorOption>(options: T[]): T[] =>
  options.map((o) => ({ ...o, ...trimName(o) }));
