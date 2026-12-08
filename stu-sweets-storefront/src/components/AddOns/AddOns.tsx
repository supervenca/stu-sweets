import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import AddedToCartModal from '@/components/AddedToCartModal/AddedToCartModal'
import AddonCard from '@/components/ProductCard/AddonCard'
import { useProducts } from '@/queries/catalog.queries'
import { useCartStore } from '@/stores/cart.store'
import { resolveCartLine, type CartItem } from '@/stores/useCartItems'
import type { Product } from '@/types/api.types'
import s from './AddOns.module.scss'

type Props = {
  /** Don't offer the product the customer is looking at */
  excludeProductId?: number
  /** Show «Товар добавлен в корзину» after adding (not needed on the cart page — the line just appears there) */
  confirm?: boolean
}

// «Не забудьте заказать» (product page, cart): products marked «Рекомендация в корзине»
// in the admin. Hidden (with its divider line) when there are none.
export default function AddOns({ excludeProductId, confirm = true }: Props) {
  const { t } = useTranslation()
  const products = useProducts()
  const addLine = useCartStore((state) => state.addLine)
  const [added, setAdded] = useState<CartItem | null>(null)

  const addons = products.data?.filter((p) => p.isCartRecommendation && p.id !== excludeProductId) ?? []
  if (addons.length === 0) return null

  function add(product: Product) {
    const name = { nameBg: product.nameBg, nameEn: product.nameEn, nameRu: product.nameRu }
    const id = addLine({ productId: product.id, name })
    if (confirm) setAdded(resolveCartLine({ id, productId: product.id, quantity: 1, name }, product, null))
  }

  return (
    <>
      <hr className={s.divider} />
      <section className={s.section} aria-labelledby="addons-title">
        <h2 id="addons-title" className={s.title}>
          {t('product.dontForget')}
        </h2>
        <div className={s.grid}>
          {addons.map((product) => (
            <AddonCard key={product.id} product={product} onAdd={add} />
          ))}
        </div>
      </section>
      <AddedToCartModal item={added} onClose={() => setAdded(null)} />
    </>
  )
}
