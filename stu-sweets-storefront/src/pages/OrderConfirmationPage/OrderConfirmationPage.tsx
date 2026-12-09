import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import LoaderIcon from '@/assets/icons/loader.svg?react'
import { ApiError } from '@/api/httpClient'
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs'
import { ButtonLink } from '@/components/Button/Button'
import Container from '@/components/Container/Container'
import LoadError from '@/components/LoadError/LoadError'
import OrderDetails from '@/components/OrderDetails/OrderDetails'
import { useOrderItemDetails } from '@/components/OrderItem/useItemDetails'
import PickupDetails from '@/components/PickupDetails/PickupDetails'
import StatusMessage from '@/components/StatusMessage/StatusMessage'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import NotFoundPage from '@/pages/NotFoundPage/NotFoundPage'
import { useProducts } from '@/queries/catalog.queries'
import { useOrder } from '@/queries/orders.queries'
import s from './OrderConfirmationPage.module.scss'


// Opened right after checkout (data already in the cache) or later via the link — the order is looked up
// by its random public token, never by the number, so nobody can open other customers' orders.
export default function OrderConfirmationPage() {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const { orderRef } = useParams()
  const order = useOrder(orderRef)
  const products = useProducts()
  const details = useOrderItemDetails()

  if (order.error instanceof ApiError && order.error.status === 404) return <NotFoundPage />

  const data = order.data

  const productOf = (id: number) => products.data?.find((product) => product.id === id)
  const lastSubCategoryId = data
    ? [...data.items].reverse().map((item) => productOf(item.productId)?.subCategoryId).find(Boolean)
    : undefined
  const date = data?.pickupSlot?.date.slice(0, 10)

  return (
    <Container className={s.page}>
      <Breadcrumbs items={[{ label: t('orderConfirmation.breadcrumb') }]} />

      {order.isError && !data ? (
        <LoadError onRetry={() => void order.refetch()} />
      ) : !data ? (
        <p className={s.loading} role="status">
          <LoaderIcon className={s.spinner} aria-hidden />
          {t('common.loading')}
        </p>
      ) : (
        <div className={s.outcome}>
          <StatusMessage type="success" title={t('orderConfirmation.title')}>
            <p className={s.statusText}>{t('orderConfirmation.orderNumber', { number: data.id })}</p>
            <p className={s.statusText}>{t('orderConfirmation.nextSteps', { email: data.customerEmail })}</p>
          </StatusMessage>

          {date && data.pickupTime && <PickupDetails date={date} time={data.pickupTime} />}

          <OrderDetails
            title={t('cart.summaryTitle')}
            items={data.items.map((item) => {
              const product = productOf(item.productId)
              return {
                key: item.id,
                product: { images: item.product.images, category: product?.category ?? null },
                title: l.name(item.product),
                details: details(item),
                price: l.price(Number(item.price) * item.quantity),
              }
            })}
            total={l.price(data.total)}
          />

          <div className={s.actions}>
            <ButtonLink to={localize('/')} size="l" fullWidth>
              {t('common.toHome')}
            </ButtonLink>
            <ButtonLink
              to={localize(lastSubCategoryId ? `/catalog/${lastSubCategoryId}` : '/')}
              variant="secondary"
              size="l"
              fullWidth
            >
              {t('common.continueShopping')}
            </ButtonLink>
          </div>
        </div>
      )}
    </Container>
  )
}
