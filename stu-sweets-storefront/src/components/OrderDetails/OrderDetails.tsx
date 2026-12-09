import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import OrderItem from '@/components/OrderItem/OrderItem'
import type { ProductImageSource } from '@/components/ProductImage/ProductImage'
import s from './OrderDetails.module.scss'

export type OrderDetailsItem = {
  key: string | number
  product: ProductImageSource | undefined
  title: string
  details: string[]
  price: ReactNode
}

type Props = {
  title: string
  items: OrderDetailsItem[]
  total: ReactNode
}

export default function OrderDetails({ title, items, total }: Props) {
  const { t } = useTranslation()
  return (
    <section className={s.box} aria-labelledby="order-details-title">
      <h2 id="order-details-title" className={s.title}>
        {title}
      </h2>
      {items.map((item) => (
        <OrderItem key={item.key} product={item.product} title={item.title} details={item.details} price={item.price} />
      ))}
      <p className={s.total}>
        <span>{t('cart.total')}</span>
        <span className={s.totalPrice}>{total}</span>
      </p>
    </section>
  )
}
