import type { Lang } from '@/i18n/languages'

// The API sends customer-facing text once per language (nameBg / nameEn / nameRu,
// descriptionBg / …). These pick the field for the page language.
// In components use the bound versions from `useLocalized()` (i18n/useLocalized.ts).

const SUFFIX: Record<Lang, 'Bg' | 'En' | 'Ru'> = { bg: 'Bg', en: 'En', ru: 'Ru' }

type Named = { nameBg: string; nameEn: string; nameRu: string }
type Described = { descriptionBg: string | null; descriptionEn: string | null; descriptionRu: string | null }

/** Product / category / cake option name in the given language. */
export function localizedName(entity: Named, lang: Lang): string {
  return entity[`name${SUFFIX[lang]}`]
}

/**
 * Description in the given language. Descriptions are optional per language,
 * so this returns '' when the admin left this language empty — the page hides the block.
 */
export function localizedDescription(entity: Described, lang: Lang): string {
  return entity[`description${SUFFIX[lang]}`]?.trim() ?? ''
}
