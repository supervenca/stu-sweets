import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import PagePlaceholder from '@/components/PagePlaceholder/PagePlaceholder'

export default function ProductPage() {
  const { t } = useTranslation()
  const { productId } = useParams()
  return <PagePlaceholder title={`${t('product.title')} #${productId}`} />
}
