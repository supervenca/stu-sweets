import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { pickupApi } from '@/api/pickup.api'

export const pickupKeys = {
  calendar: ['pickup', 'calendar'] as const,
  times: ['pickup', 'times'] as const,
}

/**
 * Pickup days for the next 120 days. Offer only days with `isAvailable: true`.
 * Kept fresh for 1 min only: other customers' orders fill up days.
 */
export function usePickupCalendar({ enabled = true } = {}) {
  return useQuery({
    queryKey: pickupKeys.calendar,
    queryFn: pickupApi.getCalendar,
    staleTime: 60 * 1000,
    enabled,
  })
}

/** Daily pickup intervals ("14:00-15:00", …) — the same every day. */
export function usePickupTimes({ enabled = true } = {}) {
  return useQuery({
    queryKey: pickupKeys.times,
    queryFn: pickupApi.getTimes,
    staleTime: Infinity,
    enabled,
  })
}

/**
 * Days a customer can pick (`isAvailable`) as a Set of "YYYY-MM-DD" + the last calendar day.
 * `days` is undefined while the calendar loads.
 */
export function useAvailablePickupDays({ enabled = true } = {}) {
  const calendar = usePickupCalendar({ enabled })
  const data = calendar.data
  const days = useMemo(
    () => (data ? new Set(data.filter((day) => day.isAvailable).map((day) => day.date)) : undefined),
    [data],
  )
  return { ...calendar, days, maxDay: data?.at(-1)?.date }
}
