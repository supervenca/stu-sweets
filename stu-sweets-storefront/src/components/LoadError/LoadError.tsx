import { useTranslation } from 'react-i18next'
import { Button } from '@/components/Button/Button'
import s from './LoadError.module.scss'

// Shown when a request failed after the automatic retries (backend down, no network).
export default function LoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation()
  return (
    <div className={s.error} role="alert">
      <p>{t('common.loadError')}</p>
      <Button variant="secondary" onClick={onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  )
}
