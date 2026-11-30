import { useTranslation } from 'react-i18next'
import PagePlaceholder from '@/components/PagePlaceholder/PagePlaceholder'

export default function PrivacyPage() {
  const { t } = useTranslation()
  return <PagePlaceholder title={t('pages.privacy')} />
}
