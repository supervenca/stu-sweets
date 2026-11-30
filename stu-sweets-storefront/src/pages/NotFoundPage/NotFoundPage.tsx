import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import PagePlaceholder from '@/components/PagePlaceholder/PagePlaceholder'
import { useLocalizedPath } from '@/i18n/useLang'

export default function NotFoundPage() {
  const { t } = useTranslation()
  const localize = useLocalizedPath()
  return (
    <PagePlaceholder title={t('pages.notFound')}>
      {t('pages.notFoundHint')} <Link to={localize('/')}>{t('common.toHome')}</Link>
    </PagePlaceholder>
  )
}
