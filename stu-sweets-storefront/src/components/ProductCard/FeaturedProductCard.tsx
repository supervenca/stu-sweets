import { Link } from 'react-router'
import ProductImage from '@/components/ProductImage/ProductImage'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import type { Product } from '@/types/api.types'
import s from './FeaturedProductCard.module.scss'

// UI Kit → Product Card / Featured (home page bestsellers): large square photo
// and the name, no frame. The design has a Price property but doesn't show it.
export default function FeaturedProductCard({ product }: { product: Product }) {
  const l = useLocalized()
  const localize = useLocalizedPath()

  return (
    <Link to={localize(`/product/${product.id}`)} className={s.card}>
      <div className={s.image}>
        <ProductImage product={product} />
      </div>
      <h3 className={s.title}>{l.name(product)}</h3>
    </Link>
  )
}
