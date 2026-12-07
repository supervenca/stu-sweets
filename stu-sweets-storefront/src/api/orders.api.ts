import type { CreateOrderPayload, PublicOrder } from '@/types/api.types'
import { http } from './httpClient'

export const ordersApi = {
  /**
   * Places an order. Returns it with `publicToken` → go to /:lang/order/:publicToken.
   * Errors to expect (ApiError.status):
   * - 400: validation (details by field), pickup day too early / full / closed,
   *        archived product, cake option not available
   * - 403: client is blacklisted
   * - 429: too many orders from this IP (5 per hour)
   */
  create: (payload: CreateOrderPayload) => http.post<PublicOrder>('/orders', payload),

  /** Order confirmation page. Throws ApiError 404 for an unknown token. */
  getByToken: (token: string) => http.get<PublicOrder>(`/orders/${encodeURIComponent(token)}`),
}
