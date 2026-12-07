import type { PickupCalendarDay, PickupTime } from '@/types/api.types'
import { http } from './httpClient'

export const pickupApi = {
  /** Next 120 days with their status (AVAILABLE / FULL / UNAVAILABLE) */
  getCalendar: () => http.get<PickupCalendarDay[]>('/pickup/calendar'),

  /** Fixed daily intervals, e.g. ["14:00-15:00", …] — same every day */
  getTimes: async (): Promise<PickupTime[]> => (await http.get<{ times: PickupTime[] }>('/pickup/times')).times,

  /** How many more cakes can still be ordered for a day ("YYYY-MM-DD") */
  getRemainingCapacity: async (date: string): Promise<number> =>
    (await http.get<{ remaining: number }>(`/pickup/remaining-capacity?date=${encodeURIComponent(date)}`)).remaining,
}
