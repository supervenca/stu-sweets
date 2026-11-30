import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import PagePlaceholder from '@/components/PagePlaceholder/PagePlaceholder'

// The URL param will become the order's public token once the backend
// stops exposing orders by sequential id (handled in the backend chat).
export default function OrderConfirmationPage() {
  const { t } = useTranslation()
  const { orderRef } = useParams()
  return (
    <PagePlaceholder title={t('orderConfirmation.title')}>
      {t('orderConfirmation.orderNumber', { number: orderRef })}
    </PagePlaceholder>
  )
}
