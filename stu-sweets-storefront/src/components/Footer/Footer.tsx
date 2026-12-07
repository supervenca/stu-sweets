import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import InstagramIcon from '@/assets/icons/instagram.svg?react'
import TelegramIcon from '@/assets/icons/telegram.svg?react'
import WhatsappIcon from '@/assets/icons/whatsapp.svg?react'
import { useLocalizedPath } from '@/i18n/useLang'
import { CONTACTS } from '@/shared/config/contacts'
import s from './Footer.module.scss'

// UI Kit → Footer, Viewport=Desktop:
//   1. hours | contacts | phone
//   2. page links | Telegram · WhatsApp · Instagram
//   3. © year
// TODO: mobile variant — waits for the client's approval of the mobile design.
export default function Footer() {
  const { t } = useTranslation()
  const localize = useLocalizedPath()

  // Order as in the design (update 2026-11-30)
  const links = [
    { to: '/about', label: t('pages.about') },
    { to: '/delivery', label: t('footer.delivery') },
    { to: '/faq', label: t('footer.faq') },
    { to: '/privacy', label: t('footer.privacy') },
    { to: '/terms', label: t('footer.terms') },
    { to: '/legal', label: t('footer.legal') },
  ]

  // A network without a link in contacts.ts is shown as a plain, non-clickable icon.
  const socials = [
    { href: CONTACTS.social.telegram, label: 'Telegram', Icon: TelegramIcon },
    { href: CONTACTS.social.whatsapp, label: 'WhatsApp', Icon: WhatsappIcon },
    { href: CONTACTS.social.instagram, label: 'Instagram', Icon: InstagramIcon },
  ]

  return (
    <footer className={s.footer}>
      <div className={s.info}>
        <section className={s.column}>
          <h2 className={s.heading}>{t('footer.workingHours')}</h2>
          <p className={s.text}>{t('footer.hours')}</p>
        </section>
        <section className={s.column}>
          <h2 className={s.heading}>{t('footer.contacts')}</h2>
          <p className={s.text}>
            <a href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a>
            <br />
            <a href={CONTACTS.social.instagram} target="_blank" rel="noreferrer">
              {CONTACTS.instagramHandle}
            </a>
          </p>
        </section>
        <section className={s.column}>
          <h2 className={s.heading}>{t('footer.phoneWhatsapp')}</h2>
          <p className={s.text}>
            <a href={`tel:${CONTACTS.phone}`}>{CONTACTS.phoneDisplay}</a>
          </p>
        </section>
      </div>

      <div className={s.row}>
        <div className={s.rowInner}>
          <nav aria-label={t('footer.navigation')}>
            <ul className={s.links}>
              {links.map((link) => (
                <li key={link.to}>
                  <Link to={localize(link.to)} className={s.link}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className={s.socials}>
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={s.socialLink}>
                    <Icon className={s.socialIcon} aria-hidden />
                  </a>
                ) : (
                  <span className={s.socialLink} role="img" aria-label={label}>
                    <Icon className={s.socialIcon} aria-hidden />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={s.row}>
        <p className={s.copyright}>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  )
}
