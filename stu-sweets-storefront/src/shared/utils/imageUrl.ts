import { ENV } from '@/shared/config/env'

/**
 * Product / banner image path from the API ("uploads/products/x.jpg") → full URL.
 * Already-absolute URLs (e.g. future S3/Cloudinary storage) are returned as is.
 */
export function getImageUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  return `${ENV.API_URL}/${path.replace(/^\/+/, '')}`
}
