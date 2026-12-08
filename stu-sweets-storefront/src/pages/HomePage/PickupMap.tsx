import { useTranslation } from 'react-i18next'
import { useLang } from '@/i18n/useLang'
import { CONTACTS } from '@/shared/config/contacts'
import s from './PickupMap.module.scss'

export default function PickupMap() {
  const { t } = useTranslation()
  const lang = useLang()
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(CONTACTS.mapQuery)}&z=16&hl=${lang}&output=embed`

  return (
    <section className={s.map}>
      <iframe title={t('home.map')} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </section>
  )
}
