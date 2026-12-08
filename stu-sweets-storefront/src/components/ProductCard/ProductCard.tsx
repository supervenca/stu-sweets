import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import ProductImage from '@/components/ProductImage/ProductImage'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import type { Product } from '@/types/api.types'
import s from './ProductCard.module.scss'

// UI Kit → Product Card, Type=Cake (catalog grid). The whole card is one link to
// the product page; the bottom "button" shows the price: "от 45 €" for cakes
// (price depends on the size), the exact price for other products.
// TODO (cart step): Type=Additional item — title, price and an "В корзину" button
// that adds the product without opening its page.
export function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const price = l.price(product.price)

  return (
    <Link to={localize(`/product/${product.id}`)} className={s.card}>
      <div className={s.image}>
        <ProductImage product={product} />
      </div>
      <h3 className={s.title}>{l.name(product)}</h3>
      <span className={s.price}>{product.category?.requiresCakeOptions ? t('common.priceFrom', { price }) : price}</span>
    </Link>
  )
}

/** UI Kit → Product Card, State=Loading: grey placeholders while the catalog loads. */
export function ProductCardSkeleton() {
  return (
    <div className={`${s.card} ${s.skeleton}`} aria-hidden>
      <div className={s.image} />
      <div className={s.lineTitle} />
      <div className={s.lineShort} />
      <div className={s.linePrice} />
    </div>
  )
}
