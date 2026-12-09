import type { CartPickup } from '@/stores/cart.store'
import type { CartItem } from '@/stores/useCartItems'
import type { CreateOrderItem, CreateOrderPayload } from '@/types/api.types'

export type ContactForm = {
  name: string
  phone: string
  email: string
  comment: string
}

/** "+359 (88) 123-45-67" → "+359881234567": the API accepts only an optional "+" and digits. */
export function normalizePhone(value: string): string {
  const trimmed = value.trim()
  return (trimmed.startsWith('+') ? '+' : '') + trimmed.replace(/\D/g, '')
}

/** Same rule as the API: at least 10 digits (BG mobile 0881234567 or +359881234567); at most 15 (E.164). */
export function isValidPhone(value: string): boolean {
  return /^\+?\d{10,15}$/.test(normalizePhone(value))
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/**
 * The API has one comment per order: the checkout comment first, then the comments the customer
 * left on product pages, each with the product name (and cake size, if the same cake is ordered twice).
 */
export function mergeComments(
  comment: string,
  items: { name: string; comment?: string }[],
  itemCommentsTitle: string,
): string | undefined {
  const itemComments = items.filter((item) => item.comment?.trim()).map((item) => `— ${item.name}: ${item.comment!.trim()}`)
  const parts = [comment.trim(), itemComments.length ? [itemCommentsTitle, ...itemComments].join('\n') : ''].filter(Boolean)
  return parts.length ? parts.join('\n\n') : undefined
}

export function buildOrderPayload({
  form,
  items,
  pickup,
  needsPickup,
  comment,
}: {
  form: ContactForm
  items: CartItem[]
  pickup: Partial<CartPickup>
  needsPickup: boolean
  comment: string | undefined
}): CreateOrderPayload {
  return {
    customerName: form.name.trim(),
    customerEmail: form.email.trim(),
    customerPhone: normalizePhone(form.phone),
    comment,
    items: items.map(({ line }): CreateOrderItem => {
      const cake = line.cake
      return {
        productId: line.productId,
        quantity: line.quantity,
        ...(line.certificate ? { certificate: true } : {}),
        ...(cake
          ? {
              cakeConfig: {
                size: cake.size,
                flavorId: cake.flavorId,
                colorId: cake.colorId,
                ...(cake.message?.trim() ? { message: cake.message.trim(), messageColorId: cake.messageColorId } : {}),
              },
            }
          : {}),
      }
    }),
    ...(needsPickup && pickup.date && pickup.time
      ? { pickupDate: `${pickup.date}T00:00:00.000Z`, pickupTime: pickup.time }
      : {}),
  }
}
