import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLocalizedPath } from '@/i18n/useLang'
import s from './Breadcrumbs.module.scss'

export type Crumb = {
  label: string
  /** Path inside the language, e.g. '/cart'. The last crumb (current page) has none. */
  to?: string
}

// UI Kit → Breadcrumbs: «Главная / … / current page», Text/Small, muted.
// "Главная" is added automatically; pass the rest of the path.
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useTranslation()
  const localize = useLocalizedPath()
  const crumbs: Crumb[] = [{ label: t('common.home'), to: '/' }, ...items]

  return (
    <nav aria-label={t('common.breadcrumbs')}>
      <ol className={s.list}>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={`${crumb.label}-${index}`} className={s.item}>
              {crumb.to && !isLast ? (
                <Link to={localize(crumb.to)} className={s.link}>
                  {crumb.label}
                </Link>
              ) : (
                <span className={s.current} aria-current={isLast ? 'page' : undefined}>
                  {crumb.label}
                </span>
              )}
              {!isLast && (
                <span className={s.separator} aria-hidden>
                  /
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
