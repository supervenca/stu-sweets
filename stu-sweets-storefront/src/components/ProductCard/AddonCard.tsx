import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button, ButtonLink } from '@/components/Button/Button'
import ProductImage from '@/components/ProductImage/ProductImage'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import type { Product } from '@/types/api.types'
import s from './AddonCard.module.scss'

type Props = {
  product: Product
  onAdd: (product: Product) => void
}

// UI Kit → Product Card, Type=Additional item («Не забудьте заказать»): photo, title, price,
// «В корзину» adds the product right away. A product that needs options or a pickup date
// (a cake marked as a recommendation) can't be added blindly → the button opens its page.
export default function AddonCard({ product, onAdd }: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const to = localize(`/product/${product.id}`)
  const needsChoices = Boolean(product.category?.requiresCakeOptions || product.category?.requiresPickupSlot)
  const name = l.name(product)

  return (
    <article className={s.card}>
      <Link to={to} className={s.image} tabIndex={-1} aria-hidden>
        <ProductImage product={product} />
      </Link>
      <h3 className={s.title}>
        <Link to={to} className={s.titleLink}>
          {name}
        </Link>
      </h3>
      <p className={s.price}>
        {needsChoices ? t('common.priceFrom', { price: l.price(product.price) }) : l.price(product.price)}
      </p>
      {needsChoices ? (
        <ButtonLink to={to} fullWidth className={s.button}>
          {t('common.addToCart')}
        </ButtonLink>
      ) : (
        <Button
          fullWidth
          className={s.button}
          onClick={() => onAdd(product)}
          aria-label={`${t('common.addToCart')}: ${name}`}
        >
          {t('common.addToCart')}
        </Button>
      )}
    </article>
  )
}
