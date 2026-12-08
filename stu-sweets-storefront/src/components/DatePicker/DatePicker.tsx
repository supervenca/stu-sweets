import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import ArrowDownIcon from '@/assets/icons/arrow-down.svg?react'
import ArrowUpIcon from '@/assets/icons/arrow-up.svg?react'
import CalendarIcon from '@/assets/icons/calendar.svg?react'
import NavArrowLeftIcon from '@/assets/icons/nav-arrow-left.svg?react'
import NavArrowRightIcon from '@/assets/icons/nav-arrow-right.svg?react'
import FormField from '@/components/FormField/FormField'
import { useFieldIds } from '@/components/FormField/useFieldIds'
import { useLocalized } from '@/i18n/useLocalized'
import { LOCALE } from '@/shared/utils/format'
import {
  addDays,
  addMonths,
  formatMonth,
  monthGrid,
  monthKey,
  todayInSofia,
  weekdayNames,
  type IsoDay,
} from './calendarDates'
import s from './DatePicker.module.scss'

type Props = {
  label: ReactNode
  /** "YYYY-MM-DD" or null */
  value: IsoDay | null
  onChange: (day: IsoDay) => void
  /** Days that can be chosen (pickup calendar: `isAvailable`) */
  availableDays: ReadonlySet<IsoDay>
  /** Last day the calendar can show (end of the pickup calendar) */
  maxDay?: IsoDay
  placeholder?: ReactNode
  error?: ReactNode
  disabled?: boolean
  id?: string
  className?: string
}

// UI Kit → Form Field (Type=Date) + Dropdown / Date + Dropdown / Calendar panel + Date picker / Day.
// The panel opens over the page (doesn't push content). Weeks start on Monday.
// Day states: Default / Hover / Selected / Today (outline) / Disabled (35%).
// Keyboard (ARIA date picker pattern): ←/→ day, ↑/↓ week, Home/End week start/end,
// PageUp/PageDown month, Enter/Space choose, Esc close.
export default function DatePicker({
  label,
  value,
  onChange,
  availableDays,
  maxDay,
  placeholder,
  error,
  disabled = false,
  id,
  className,
}: Props) {
  const { t } = useTranslation()
  const l = useLocalized()
  const locale = LOCALE[l.lang]
  const ids = useFieldIds(id)
  const labelId = `${ids.controlId}-label`
  const valueId = `${ids.controlId}-value`
  const panelId = useId()

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const gridRef = useRef<HTMLTableElement>(null)
  /** Move DOM focus to the focused day after the next render (open / keyboard navigation) */
  const focusDayRef = useRef(false)

  const today = todayInSofia()
  const [open, setOpen] = useState(false)
  // The highlighted day; the shown month is always this day's month.
  const [focusedDay, setFocusedDay] = useState<IsoDay>(value ?? today)
  const monthStart = `${monthKey(focusedDay)}-01`
  const canGoBack = monthKey(focusedDay) > monthKey(today)
  const canGoForward = !maxDay || monthKey(focusedDay) < monthKey(maxDay)

  // Close on click outside.
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (!open || !focusDayRef.current) return
    focusDayRef.current = false
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focusedDay}"]`)?.focus()
  }, [open, focusedDay])

  function firstAvailable(): IsoDay {
    return [...availableDays].sort()[0] ?? today
  }

  function openPanel() {
    if (disabled) return
    setFocusedDay(value ?? firstAvailable())
    focusDayRef.current = true
    setOpen(true)
  }

  function close({ returnFocus = true } = {}) {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  function clampDay(day: IsoDay): IsoDay {
    if (day < today) return today
    if (maxDay && day > maxDay) return maxDay
    return day
  }

  function moveFocus(day: IsoDay) {
    focusDayRef.current = true
    setFocusedDay(clampDay(day))
  }

  function showMonth(amount: number) {
    // Arrow buttons keep focus on themselves; only the shown month changes.
    const target = addMonths(focusedDay, amount)
    setFocusedDay(clampDay(target))
  }

  function choose(day: IsoDay) {
    if (!availableDays.has(day)) return
    onChange(day)
    close()
  }

  function onDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, day: IsoDay) {
    const weekday = (new Date(`${day}T00:00:00.000Z`).getUTCDay() + 6) % 7
    const moves: Record<string, () => IsoDay> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -weekday),
      End: () => addDays(day, 6 - weekday),
      PageUp: () => addMonths(day, -1),
      PageDown: () => addMonths(day, 1),
    }
    const move = moves[event.key]
    if (move) {
      event.preventDefault()
      moveFocus(move())
    }
  }

  const weekdays = weekdayNames(locale)

  return (
    <FormField
      {...ids}
      label={label}
      error={error}
      labelAs="span"
      labelId={labelId}
      className={className}
    >
      <div
        ref={rootRef}
        className={s.root}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            // Inside a modal: close only the calendar, not the modal
            event.preventDefault()
            event.stopPropagation()
            close()
          }
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          id={ids.controlId}
          className={s.box}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ids.errorId : undefined}
          disabled={disabled}
          data-open={open ? '' : undefined}
          data-invalid={error ? '' : undefined}
          data-disabled={disabled ? '' : undefined}
          onClick={() => (open ? close({ returnFocus: false }) : openPanel())}
        >
          <CalendarIcon className={s.leadingIcon} aria-hidden />
          <span id={valueId} className={value ? s.value : `${s.value} ${s.placeholder}`}>
            {value ? l.date(value) : placeholder}
          </span>
          <span className={s.trailingIcon} aria-hidden>
            {open ? <ArrowUpIcon /> : <ArrowDownIcon />}
          </span>
        </button>

        {open && (
          <div id={panelId} className={s.panel} role="dialog" aria-modal="false" aria-labelledby={`${panelId}-month`}>
            <div className={s.monthNav}>
              <button
                type="button"
                className={s.monthButton}
                onClick={() => showMonth(-1)}
                disabled={!canGoBack}
                aria-label={t('pickup.previousMonth')}
              >
                <NavArrowLeftIcon aria-hidden />
              </button>
              <h3 id={`${panelId}-month`} className={s.month} aria-live="polite">
                {formatMonth(monthStart, locale)}
              </h3>
              <button
                type="button"
                className={s.monthButton}
                onClick={() => showMonth(1)}
                disabled={!canGoForward}
                aria-label={t('pickup.nextMonth')}
              >
                <NavArrowRightIcon aria-hidden />
              </button>
            </div>

            <table ref={gridRef} className={s.grid} role="grid" aria-labelledby={`${panelId}-month`}>
              <thead>
                <tr>
                  {weekdays.map((weekday) => (
                    <th key={weekday.long} scope="col" abbr={weekday.long} className={s.weekday}>
                      {weekday.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthGrid(monthStart).map((week) => (
                  <tr key={week[0]}>
                    {week.map((day) => {
                      const inMonth = monthKey(day) === monthKey(monthStart)
                      const available = inMonth && availableDays.has(day)
                      const selected = day === value
                      return (
                        <td key={day} role="gridcell" aria-selected={selected || undefined}>
                          {inMonth ? (
                            <button
                              type="button"
                              className={s.day}
                              data-day={day}
                              data-today={day === today ? '' : undefined}
                              data-selected={selected ? '' : undefined}
                              aria-disabled={!available || undefined}
                              aria-current={day === today ? 'date' : undefined}
                              aria-label={l.date(day)}
                              tabIndex={day === focusedDay ? 0 : -1}
                              onClick={() => choose(day)}
                              onKeyDown={(event) => onDayKeyDown(event, day)}
                            >
                              {Number(day.slice(8))}
                            </button>
                          ) : (
                            // Neighbour months' days: shown muted, as in the design, not interactive
                            <span className={s.day} aria-hidden data-outside="">
                              {Number(day.slice(8))}
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <p className={s.hint}>{t('pickup.chooseAvailableDate')}</p>
          </div>
        )}
      </div>
    </FormField>
  )
}
