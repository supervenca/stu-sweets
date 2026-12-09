import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '@/api/orders.api'
import type { CreateOrderPayload } from '@/types/api.types'
import { pickupKeys } from './pickup.queries'

export const orderKeys = {
  byToken: (token: string) => ['order', token] as const,
}

/** Order confirmation page */
export function useOrder(token: string | undefined) {
  return useQuery({
    queryKey: orderKeys.byToken(token ?? ''),
    queryFn: () => ordersApi.getByToken(token!),
    enabled: Boolean(token),
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => ordersApi.create(payload),
    networkMode: 'always',
    onSuccess: (order) => {
      // The confirmation page opens instantly, without refetching.
      queryClient.setQueryData(orderKeys.byToken(order.publicToken), order)
      // The order took a place on its pickup day.
      void queryClient.invalidateQueries({ queryKey: pickupKeys.calendar })
    },
  })
}
