import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './httpClient'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The catalog changes rarely: data is reused across pages for 5 min
      // without refetching (categories in the header, products on every page).
      staleTime: 5 * 60 * 1000,
      // Retry network errors / 5xx (Render free plan wakes up slowly),
      // but not 4xx — a 404 product won't appear on a retry.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false
        return failureCount < 2
      },
      refetchOnWindowFocus: false,
    },
  },
})
