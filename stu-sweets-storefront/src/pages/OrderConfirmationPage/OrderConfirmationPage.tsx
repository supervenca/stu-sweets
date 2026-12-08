import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import PagePlaceholder from '@/components/PagePlaceholder/PagePlaceholder'

export default function OrderConfirmationPage() {
  const { t } = useTranslation()
  const { orderRef } = useParams()
  return (
    <PagePlaceholder title={t('orderConfirmation.title')}>
      {t('orderConfirmation.orderNumber', { number: orderRef })}
    </PagePlaceholder>
  )
}
