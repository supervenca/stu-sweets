import { useTranslation } from 'react-i18next'
import { Link, Outlet, ScrollRestoration } from 'react-router'
import logo from '@/assets/stu_logo.svg'
import LanguageSwitcher from '@/components/LanguageSwitcher/LanguageSwitcher'
import { useLocalizedPath } from '@/i18n/useLang'
import s from './Layout.module.scss'

// TEMPORARY skeleton header/footer — only to navigate between placeholder
// pages and test language switching. Will be replaced by Header / Footer
// components built from the UI Kit.
export default function Layout() {
  const { t } = useTranslation()
  const localize = useLocalizedPath()

  return (
    <div className={s.layout}>
      <header className={s.header}>
        <Link to={localize('/')} className={s.logo}>
          <img src={logo} alt="Stu Sweets" width={177} height={28} />
        </Link>
        <nav className={s.nav}>
          <Link to={localize('/catalog/1')}>{t('catalog.title')}</Link>
          <Link to={localize('/product/1')}>{t('product.title')}</Link>
          <Link to={localize('/delivery')}>{t('header.deliveryAndPayment')}</Link>
          <Link to={localize('/cart')}>{t('header.cart')}</Link>
        </nav>
        <LanguageSwitcher />
      </header>

      <main className={s.main}>
        <Outlet />
      </main>

      <footer className={s.footer}>
        {/* Link order as in the Footer component (design update 2026-11-30) */}
        <nav className={s.nav}>
          <Link to={localize('/about')}>{t('pages.about')}</Link>
          <Link to={localize('/delivery')}>{t('footer.delivery')}</Link>
          <Link to={localize('/faq')}>{t('footer.faq')}</Link>
          <Link to={localize('/privacy')}>{t('footer.privacy')}</Link>
          <Link to={localize('/terms')}>{t('footer.terms')}</Link>
          <Link to={localize('/legal')}>{t('footer.legal')}</Link>
        </nav>
        {/* TEMPORARY: pages without a footer link in the design */}
        <nav className={s.nav}>
          <Link to={localize('/contacts')}>{t('pages.contacts')}</Link>
          <Link to={localize('/feedback')}>{t('pages.feedback')}</Link>
        </nav>
        <p className={s.copyright}>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
      </footer>

      <ScrollRestoration />
    </div>
  )
}
