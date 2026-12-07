import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import ArrowDownIcon from '@/assets/icons/arrow-down.svg?react'
import ArrowUpIcon from '@/assets/icons/arrow-up.svg?react'
import s from './DropdownMenu.module.scss'

export type DropdownMenuItem = {
  key: string
  label: ReactNode
  /** Navigation link… */
  to?: string
  /** …or an action (e.g. switch language) */
  onSelect?: () => void
  /** Current page / current value → highlighted */
  selected?: boolean
  /** `lang` attribute for the item text (language names) */
  lang?: string
}

type Props = {
  /** Trigger text: category name, "RU"… */
  label: ReactNode
  items: DropdownMenuItem[]
  /** UI Kit → Navigation / Menu item, type=menu (dark text) or type=language selector (accent text) */
  variant?: 'menu' | 'language'
  /** Trigger in the "active" state (current section) */
  active?: boolean
  /** Panel aligned to the trigger's start (left) or end (right edge of the header) */
  align?: 'start' | 'end'
  /** Panel width, px (design: 260 navigation, 200 language) */
  panelWidth?: number
  /** Accessible name of the trigger if `label` alone isn't clear (e.g. "Язык: RU") */
  ariaLabel?: string
}

// UI Kit → Dropdown / Menu, Dropdown / Language (+ Navigation / Language panel).
// "Disclosure" navigation pattern: a button toggles a list of links.
// Opens on click / Enter / Space, and on hover for mouse users; closes on
// Escape (focus back to the trigger), click outside, choosing an item, page change.
export default function DropdownMenu({
  label,
  items,
  variant = 'menu',
  active = false,
  align = 'start',
  panelWidth,
  ariaLabel,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const { pathname } = useLocation()

  // The menu remembers the page it was opened on and counts as open only there,
  // so it closes by itself when the page changes (an item link was followed).
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === pathname
  const setOpen = (value: boolean | ((current: boolean) => boolean)) =>
    setOpenedOn((current) => {
      const next = typeof value === 'function' ? value(current === pathname) : value
      return next ? pathname : null
    })

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpenedOn(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  // Hover only for real mouse pointers, so a tap on touch screens doesn't open+close.
  const hoverable = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

  return (
    <div
      ref={rootRef}
      className={s.root}
      onKeyDown={onKeyDown}
      onMouseEnter={() => hoverable() && setOpen(true)}
      onMouseLeave={() => hoverable() && setOpen(false)}
      // Tabbing out of the menu closes it.
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`${s.trigger} ${s[variant]}`}
        data-active={active || undefined}
        data-open={open || undefined}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={ariaLabel}
        onClick={(event) => {
          // A mouse click on a menu that hover has already opened keeps it open
          // (otherwise hover opens it and the click instantly closes it).
          // Keyboard Enter/Space (event.detail === 0) and touch taps still toggle.
          if (event.detail > 0 && hoverable()) setOpen(true)
          else setOpen((value) => !value)
        }}
      >
        <span>{label}</span>
        {open ? <ArrowUpIcon className={s.arrow} aria-hidden /> : <ArrowDownIcon className={s.arrow} aria-hidden />}
      </button>

      {/* Outer wrapper bridges the 8px gap under the trigger so hover doesn't drop on the way to the panel. */}
      <div className={`${s.panelWrap} ${s[align]}`} hidden={!open}>
        <ul id={panelId} className={s.panel} style={panelWidth ? { width: panelWidth } : undefined}>
          {items.map((item) => (
            <li key={item.key}>
              {item.to ? (
                <Link
                  to={item.to}
                  className={s.option}
                  data-selected={item.selected || undefined}
                  aria-current={item.selected ? 'page' : undefined}
                  lang={item.lang}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  type="button"
                  className={s.option}
                  data-selected={item.selected || undefined}
                  aria-current={item.selected || undefined}
                  lang={item.lang}
                  onClick={() => {
                    item.onSelect?.()
                    setOpen(false)
                  }}
                >
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
