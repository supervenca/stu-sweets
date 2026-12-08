import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CakeSize, LocalizedName, PickupTime } from '@/types/api.types'

// Cart — kept in the browser (localStorage), so it survives reloads and tabs.
//
// Only ids and the customer's choices are stored. Names, photos and prices are
// read fresh from the catalog (useCartItems) — so a price change in the admin
// shows up in the cart right away, and the order is sent with current data.

/** Customer's cake choices — the same shape POST /orders expects in `cakeConfig`. */
export type CakeChoice = {
  size: CakeSize
  flavorId: string
  colorId: string
  /** Inscription text; only together with messageColorId */
  message?: string
  messageColorId?: string
}

export type CartLine = {
  /** Local id of the cart line (the same product with other options = another line) */
  id: string
  productId: number
  quantity: number
  cake?: CakeChoice
  certificate?: boolean
  /** "Комментарий к заказу" from the product page (the API has one comment per order — merged at checkout) */
  comment?: string
  /** Product name at the moment of adding — shown if the product is later archived/removed */
  name: LocalizedName
}

/** One pickup date + time for the whole order (the API accepts one per order). */
export type CartPickup = {
  /** "YYYY-MM-DD" (pickup calendar day) */
  date: string
  time: PickupTime
}

export type NewCartLine = Omit<CartLine, 'id' | 'quantity'> & { quantity?: number }

type CartState = {
  lines: CartLine[]
  /** Pickup date/time of the order. Only used if the cart has an item that requires pickup. */
  pickup: Partial<CartPickup>
  /** Adds a line; the same product with exactly the same options just gets +quantity. Returns the line id. */
  addLine: (line: NewCartLine) => string
  /** Replaces the options of a line ("Изменить параметры"); merges with an identical line if there is one. */
  updateLine: (id: string, line: Omit<NewCartLine, 'quantity'>) => void
  setQuantity: (id: string, quantity: number) => void
  removeLine: (id: string) => void
  setPickup: (pickup: Partial<CartPickup>) => void
  clear: () => void
}

/** Lines with the same product and the same choices are merged. */
function sameChoice(a: Omit<NewCartLine, 'name'>, b: Omit<NewCartLine, 'name'>): boolean {
  return (
    a.productId === b.productId &&
    (a.certificate ?? false) === (b.certificate ?? false) &&
    (a.comment ?? '') === (b.comment ?? '') &&
    JSON.stringify(normalizeCake(a.cake)) === JSON.stringify(normalizeCake(b.cake))
  )
}

function normalizeCake(cake: CakeChoice | undefined) {
  if (!cake) return null
  return [cake.size, cake.flavorId, cake.colorId, cake.message ?? '', cake.message ? (cake.messageColorId ?? '') : '']
}

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      pickup: {},

      addLine: ({ quantity = 1, ...line }) => {
        const existing = get().lines.find((l) => sameChoice(l, line))
        if (existing) {
          set((state) => ({
            lines: state.lines.map((l) => (l.id === existing.id ? { ...l, quantity: l.quantity + quantity } : l)),
          }))
          return existing.id
        }
        const id = newId()
        set((state) => ({ lines: [...state.lines, { ...line, id, quantity }] }))
        return id
      },

      updateLine: (id, line) =>
        set((state) => {
          const current = state.lines.find((l) => l.id === id)
          if (!current) return state
          const twin = state.lines.find((l) => l.id !== id && sameChoice(l, line))
          if (twin) {
            // Now identical to another line → one line with both quantities.
            return {
              lines: state.lines
                .filter((l) => l.id !== id)
                .map((l) => (l.id === twin.id ? { ...l, quantity: l.quantity + current.quantity } : l)),
            }
          }
          return { lines: state.lines.map((l) => (l.id === id ? { ...line, id, quantity: l.quantity } : l)) }
        }),

      setQuantity: (id, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.id === id ? { ...l, quantity: Math.max(1, Math.floor(quantity)) } : l)),
        })),

      removeLine: (id) => set((state) => ({ lines: state.lines.filter((l) => l.id !== id) })),

      setPickup: (pickup) => set({ pickup }),

      clear: () => set({ lines: [], pickup: {} }),
    }),
    {
      name: 'stu-sweets-cart',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lines, pickup }) => ({ lines, pickup }),
    },
  ),
)
