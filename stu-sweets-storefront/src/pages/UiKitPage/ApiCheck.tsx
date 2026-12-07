import { useTranslation } from 'react-i18next'
import { useLocalized } from '@/i18n/useLocalized'
import { useCakeConfig, useCategoryTree, useProducts } from '@/queries/catalog.queries'
import { usePickupCalendar, usePickupTimes } from '@/queries/pickup.queries'
import { offeredSizes } from '@/shared/utils/cakeSize'
import s from './UiKitPage.module.scss'

// DEV ONLY: shows that the data layer works end to end (hooks → API → localized
// names, prices, dates). Part of the /ui-kit showcase.
export default function ApiCheck() {
  const { t } = useTranslation()
  const l = useLocalized()
  const tree = useCategoryTree()
  const products = useProducts()
  const firstCake = products.data?.find((p) => p.category?.requiresCakeOptions)
  const cakeConfig = useCakeConfig(firstCake?.id ?? 0, { enabled: Boolean(firstCake) })
  const calendar = usePickupCalendar()
  const times = usePickupTimes()

  if (tree.isPending || products.isPending) return <p>{t('common.loadingProducts')}</p>
  if (tree.isError || products.isError) return <p className={s.error}>API error: {String(products.error ?? 'categories')}</p>

  const firstAvailableDay = calendar.data?.find((day) => day.isAvailable)

  return (
    <dl className={s.apiCheck}>
      <dt>Категории</dt>
      <dd>
        {tree.data?.map((category) => (
          <div key={category.id}>
            <b>{l.name(category)}</b>: {category.subCategories.map((sub) => l.name(sub)).join(', ') || '—'}
          </div>
        ))}
      </dd>
      <dt>Товары ({products.data.length})</dt>
      <dd>
        {products.data.map((product) => (
          <div key={product.id}>
            {l.name(product)} — {t('common.priceFrom', { price: l.price(product.price) })}
          </div>
        ))}
      </dd>
      {firstCake && (
        <>
          <dt>Размеры «{l.name(firstCake)}»</dt>
          <dd>
            {cakeConfig.data
              ? offeredSizes(cakeConfig.data)
                  .map(({ size, price }) => `${t(`cakeSizes.${size}`)} — ${l.price(price)}`)
                  .join(' · ')
              : cakeConfig.isPending ? '…' : 'нет конфигурации'}
          </dd>
        </>
      )}
      <dt>Самовывоз</dt>
      <dd>
        первый доступный день: {firstAvailableDay ? l.date(firstAvailableDay.date) : calendar.isPending ? '…' : 'поле isAvailable ещё не задеплоено'};
        интервалы: {times.data?.map(l.pickupTime).join(', ') ?? '…'}
      </dd>
    </dl>
  )
}
