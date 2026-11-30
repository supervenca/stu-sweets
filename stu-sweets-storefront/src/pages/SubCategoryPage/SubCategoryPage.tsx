import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import PagePlaceholder from '@/components/PagePlaceholder/PagePlaceholder'

export default function SubCategoryPage() {
  const { t } = useTranslation()
  const { subCategoryId } = useParams()
  return <PagePlaceholder title={`${t('catalog.title')} #${subCategoryId}`} />
}
