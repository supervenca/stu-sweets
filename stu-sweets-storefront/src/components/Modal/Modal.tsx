import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import CloseIcon from '@/assets/icons/close.svg?react'
import s from './Modal.module.scss'

type Props = {
  open: boolean
  onClose: () => void
  title: ReactNode
  /** Close icon (×) next to the title: «Товар добавлен», «Размеры тортов». The remove confirmation has none. */
  showClose?: boolean
  /** Panel width from the design: s = 480 (confirmations), m = 560 (added to cart), l = 760 (size guide) */
  size?: 's' | 'm' | 'l'
  /**
   * Let dropdowns (calendar, time list) hang out of the panel instead of being cut off by it.
   * Only for short modals that always fit the screen (Checkout / Edit pickup).
   */
  overflowVisible?: boolean
  children: ReactNode
}

// Desktop modal from the design (Cart / Added confirmation, Cart / Remove confirmation,
// Product / Size guide, Checkout / Edit pickup): surface, radius 12, padding 32, gap 24,
// dimmed page behind (#222 50%).
// Built on the native <dialog>: focus moves inside and stays there, Esc closes,
// the rest of the page is inert for screen readers. A click on the dimmed area closes too.
// TODO: mobile variant (bottom sheet) — waits for the mobile design approval.
export default function Modal({ open, onClose, title, showClose = false, size = 's', overflowVisible = false, children }: Props) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={[s.dialog, s[size], overflowVisible && s.overflowVisible].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
      // Esc: keep React state in charge of closing
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // A click on the backdrop lands on the <dialog> itself (the panel content is inside .panel)
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      {open && (
        <div className={s.panel}>
          <div className={s.heading}>
            <h2 id={titleId} className={s.title}>
              {title}
            </h2>
            {showClose && (
              <button type="button" className={s.close} onClick={onClose} aria-label={t('common.close')}>
                <CloseIcon aria-hidden />
              </button>
            )}
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

/** Row of buttons at the bottom of a modal (equal widths, 12px apart). */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className={s.actions}>{children}</div>
}
