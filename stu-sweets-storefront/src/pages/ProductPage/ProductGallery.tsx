import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import NavArrowLeftIcon from '@/assets/icons/nav-arrow-left.svg?react'
import NavArrowRightIcon from '@/assets/icons/nav-arrow-right.svg?react'
import ProductImage from '@/components/ProductImage/ProductImage'
import type { Product } from '@/types/api.types'
import s from './ProductGallery.module.scss'

type Props = {
  product: Pick<Product, 'images' | 'category'>
  name: string
}

export default function ProductGallery({ product, name }: Props) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const count = product.images.length
  const current = Math.min(index, Math.max(count - 1, 0))

  const go = (step: number) => setIndex((current + step + count) % count)

  return (
    <div className={s.gallery}>
      <div className={s.photo}>
        <ProductImage
          key={current}
          product={product}
          index={current}
          alt={count > 1 ? `${name} — ${t('product.photoOf', { current: current + 1, total: count })}` : name}
          eager
        />
        {count > 1 && (
          <>
            <button type="button" className={`${s.arrow} ${s.prev}`} onClick={() => go(-1)} aria-label={t('product.previousPhoto')}>
              <NavArrowLeftIcon aria-hidden />
            </button>
            <button type="button" className={`${s.arrow} ${s.next}`} onClick={() => go(1)} aria-label={t('product.nextPhoto')}>
              <NavArrowRightIcon aria-hidden />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className={s.thumbnails}>
          {product.images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                className={s.thumbnail}
                onClick={() => setIndex(i)}
                aria-current={i === current || undefined}
                aria-label={t('product.photoOf', { current: i + 1, total: count })}
              >
                <ProductImage product={product} index={i} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
