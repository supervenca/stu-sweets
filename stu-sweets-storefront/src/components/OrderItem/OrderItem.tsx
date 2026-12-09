import type { ReactNode } from 'react'
import { Link } from 'react-router'
import ProductImage from '@/components/ProductImage/ProductImage'
import type { ProductImageSource } from '@/components/ProductImage/ProductImage'
import s from './OrderItem.module.scss'

type Props = {
  /** For the photo (placeholder icon by category if there is none) */
  product: ProductImageSource | undefined
  title: string
  /** Link to the product page (cart); plain text in modals */
  to?: string
  /** Option lines / description under the title */
  details?: string[]
  price: ReactNode
  /** Extra content under the price (e.g. "Товар больше недоступен") */
  children?: ReactNode
}

// UI Kit → Order Item: photo 72×88 | title (UI/Action), options (Text/Small, muted), price (UI/Action).
// Used in Cart Item, Cart / Added confirmation and the checkout summary.
export default function OrderItem({ product, title, to, details = [], price, children }: Props) {
  return (
    <div className={s.item}>
      <div className={s.image}>{product && <ProductImage product={product} />}</div>
      <div className={s.details}>
        {to ? (
          <Link to={to} className={`${s.title} ${s.link}`}>
            {title}
          </Link>
        ) : (
          <p className={s.title}>{title}</p>
        )}
        {details.length > 0 && (
          <p className={s.options}>
            {details.map((line, index) => (
              <span key={index} className={s.optionLine}>
                {line}
              </span>
            ))}
          </p>
        )}
        <p className={s.price}>{price}</p>
        {children}
      </div>
    </div>
  )
}
