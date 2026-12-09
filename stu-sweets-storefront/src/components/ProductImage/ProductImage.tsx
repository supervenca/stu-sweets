import { useState } from 'react'
import CategoryIcon from '@/components/CategoryIcon/CategoryIcon'
import { getImageUrl } from '@/shared/utils/imageUrl'
import type { Product } from '@/types/api.types'
import s from './ProductImage.module.scss'

/** What the photo needs: images (only `imageUrl` is used — placed orders return just that) + category for the placeholder */
export type ProductImageSource = {
  images: { imageUrl: string }[]
  category: Product['category'] | null
}

type Props = {
  product: ProductImageSource
  /** Which photo of the product (gallery); default the first one */
  index?: number
  /** Decorative in cards (the name is right below); pass a text for the product page gallery */
  alt?: string
  /** Load immediately (above the fold) instead of lazily */
  eager?: boolean
}

// Product photo placeholder
export default function ProductImage({ product, index = 0, alt = '', eager = false }: Props) {
  const path = product.images[index]?.imageUrl
  const [failedPath, setFailedPath] = useState<string | null>(null)

  if (!path || failedPath === path) {
    return (
      <div className={s.placeholder} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <CategoryIcon category={product.category ?? { nameEn: '' }} className={s.icon} />
      </div>
    )
  }

  return (
    <img
      className={s.image}
      src={getImageUrl(path)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailedPath(path)}
    />
  )
}
