import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import ArrowDownIcon from '@/assets/icons/arrow-down.svg?react'
import ArrowUpIcon from '@/assets/icons/arrow-up.svg?react'
import CategoryIcon from '@/components/CategoryIcon/CategoryIcon'
import { useLocalizedPath } from '@/i18n/useLang'
import { useLocalized } from '@/i18n/useLocalized'
import type { CategoryWithSubCategories } from '@/queries/catalog.queries'
import s from './CatalogSideNav.module.scss'


export default function CatalogSideNav({ categories }: { categories: CategoryWithSubCategories[] }) {
  const { t } = useTranslation()
  const l = useLocalized()
  const localize = useLocalizedPath()
  const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(new Set())

  function toggle(id: number) {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <nav className={s.nav} aria-label={t('catalog.categories')}>
      {categories
        .filter((category) => category.subCategories.length > 0)
        .map((category) => {
          const expanded = !collapsed.has(category.id)
          const listId = `catalog-group-${category.id}`
          return (
            <div key={category.id} className={s.group}>
              <button
                type="button"
                className={s.header}
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={() => toggle(category.id)}
              >
                <CategoryIcon category={category} className={s.icon} />
                <span className={s.headerLabel}>{l.name(category)}</span>
                {expanded ? <ArrowUpIcon className={s.icon} aria-hidden /> : <ArrowDownIcon className={s.icon} aria-hidden />}
              </button>
              <ul id={listId} className={s.items} hidden={!expanded}>
                {category.subCategories.map((sub) => (
                  <li key={sub.id}>
                    <NavLink to={localize(`/catalog/${sub.id}`)} className={s.item}>
                      {l.name(sub)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
    </nav>
  )
}
