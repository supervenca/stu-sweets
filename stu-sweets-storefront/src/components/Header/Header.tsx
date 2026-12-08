import { useTranslation } from 'react-i18next'
import { Link, NavLink, useMatch } from 'react-router'
import logo from '@/assets/stu_logo.svg'
import BasketIcon from '@/assets/icons/basket.svg?react'
import InstagramIcon from '@/assets/icons/instagram.svg?react'
import DropdownMenu from '@/components/DropdownMenu/DropdownMenu'
import { LANG_NAMES, SUPPORTED_LANGS } from '@/i18n/languages'
import { useLang, useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import { useSwitchLanguage } from '@/i18n/useSwitchLanguage'
import { useCartStore } from '@/stores/cart.store'
import { useCategoryTree, useProduct } from '@/queries/catalog.queries'
import { CONTACTS } from '@/shared/config/contacts'
import s from './Header.module.scss'

// UI Kit → Header, Viewport=Desktop:
//   Top bar (72px):    Instagram | logo (centered) | language · cart
//   Navigation (60px): categories with subcategory dropdowns | «Доставка и оплата»
// TODO: mobile variant — waits for the client's approval of the mobile design.
export default function Header() {
  const { t } = useTranslation()
  const lang = useLang()
  const localize = useLocalizedPath()
  const l = useLocalized()
  const switchLanguage = useSwitchLanguage()
  const tree = useCategoryTree()
  // Pieces in the cart → badge on the basket icon (built from design tokens, not drawn in the design).
  const cartCount = useCartStore((state) => state.lines.reduce((sum, line) => sum + line.quantity, 0))

  // Current section → highlight its category and subcategory.
  const catalogMatch = useMatch('/:lang/catalog/:subCategoryId')
  const productMatch = useMatch('/:lang/product/:productId')
  const currentProduct = useProduct(Number(productMatch?.params.productId))
  const currentSubCategoryId = catalogMatch
    ? Number(catalogMatch.params.subCategoryId)
    : (currentProduct.data?.subCategoryId ?? null)
  const currentCategoryId = productMatch
    ? (currentProduct.data?.categoryId ?? null)
    : (tree.data?.flatMap((c) => c.subCategories).find((sub) => sub.id === currentSubCategoryId)?.categoryId ?? null)

  // A category without subcategories has nowhere to lead (there is no category page) → not shown.
  const categories = tree.data?.filter((category) => category.subCategories.length > 0) ?? []

  return (
    <header className={s.header}>
      <div className={s.topBar}>
        <div className={s.start}>
          <a className={s.iconLink} href={CONTACTS.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
            <InstagramIcon className={s.social} aria-hidden />
          </a>
        </div>

        <Link to={localize('/')} className={s.logo} aria-label={`Stu Sweets — ${t('common.home')}`}>
          <img src={logo} alt="" width={177} height={28} />
        </Link>

        <div className={s.end}>
          <DropdownMenu
            variant="language"
            align="end"
            panelWidth={200}
            label={lang.toUpperCase()}
            ariaLabel={`${t('header.language')}: ${LANG_NAMES[lang]}`}
            items={SUPPORTED_LANGS.map((code) => ({
              key: code,
              label: LANG_NAMES[code],
              lang: code,
              selected: code === lang,
              onSelect: () => switchLanguage(code),
            }))}
          />
          <Link
            to={localize('/cart')}
            className={`${s.iconLink} ${s.cart}`}
            aria-label={cartCount > 0 ? `${t('header.cart')} (${cartCount})` : t('header.cart')}
          >
            <BasketIcon className={s.icon} aria-hidden />
            {cartCount > 0 && (
              <span className={s.badge} aria-hidden>
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav className={s.nav} aria-label={t('catalog.title')}>
        <ul className={s.categories}>
          {categories.map((category) => (
            <li key={category.id}>
              <DropdownMenu
                label={l.name(category)}
                active={category.id === currentCategoryId}
                panelWidth={260}
                items={category.subCategories.map((sub) => ({
                  key: String(sub.id),
                  label: l.name(sub),
                  to: localize(`/catalog/${sub.id}`),
                  selected: sub.id === currentSubCategoryId,
                }))}
              />
            </li>
          ))}
        </ul>

        <NavLink to={localize('/delivery')} className={s.navLink}>
          {t('header.deliveryAndPayment')}
        </NavLink>
      </nav>
    </header>
  )
}
