// Calendar math on "YYYY-MM-DD" strings (UTC), so a day never shifts with the
// visitor's time zone. Used by DatePicker.

export type IsoDay = string

export function toIsoDay(date: Date): IsoDay {
  return date.toISOString().slice(0, 10)
}

export function parseIsoDay(day: IsoDay): Date {
  return new Date(`${day}T00:00:00.000Z`)
}

export function addDays(day: IsoDay, amount: number): IsoDay {
  const date = parseIsoDay(day)
  date.setUTCDate(date.getUTCDate() + amount)
  return toIsoDay(date)
}

/** First day of the month containing `day`, moved by `amount` months */
export function addMonths(day: IsoDay, amount: number): IsoDay {
  const date = parseIsoDay(day)
  return toIsoDay(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + amount, 1)))
}

/** "2026-12" — to compare months */
export function monthKey(day: IsoDay): string {
  return day.slice(0, 7)
}

/** Today in Sofia (the bakery's time zone), as "YYYY-MM-DD" */
export function todayInSofia(): IsoDay {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia' }).format(new Date())
}

/** 6×7 or 5×7 grid of days for the month of `monthStart`, weeks start on Monday */
export function monthGrid(monthStart: IsoDay): IsoDay[][] {
  const first = parseIsoDay(monthStart)
  const mondayOffset = (first.getUTCDay() + 6) % 7
  const start = addDays(monthStart, -mondayOffset)
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  const weeks = Math.ceil((mondayOffset + daysInMonth) / 7)
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => addDays(start, week * 7 + weekday)),
  )
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1)
}

/** "Сентябрь 2026" / "Септември 2026" / "September 2026" */
export function formatMonth(monthStart: IsoDay, locale: string): string {
  const text = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(parseIsoDay(monthStart))
    .replace(/\s+г\.$/, '')
  return capitalize(text)
}

/** ["Пн", "Вт", …] starting on Monday */
export function weekdayNames(locale: string): { short: string; long: string }[] {
  // 2024-01-01 was a Monday
  return Array.from({ length: 7 }, (_, i) => {
    const date = parseIsoDay(addDays('2024-01-01', i))
    return {
      short: capitalize(new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(date).replace('.', '')),
      long: new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(date),
    }
  })
}
