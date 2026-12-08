import { useQueries } from '@tanstack/react-query'
import { useMemo } from 'react'
import { catalogApi } from '@/api/catalog.api'
import { catalogKeys, useProducts } from '@/queries/catalog.queries'
import { sizePrice } from '@/shared/utils/cakeSize'
import { toPrice } from '@/shared/utils/format'
import type { CakeColorOption, CakeConfig, CakeFlavorOption, Product } from '@/types/api.types'
import { useCartStore, type CartLine } from './cart.store'

/**
 * Why a line can't be ordered as is:
 * - unavailable    — the product was archived/removed (not in the public catalog any more)
 * - optionsChanged — the chosen size/filling/color is no longer offered → choose again
 */
export type CartItemProblem = 'unavailable' | 'optionsChanged'

export type CartItem = {
  line: CartLine
  /** undefined while loading or if the product is no longer available */
  product: Product | undefined
  /** Price of one piece with the chosen options; null if unknown */
  unitPrice: number | null
  flavor?: CakeFlavorOption
  color?: CakeColorOption
  messageColor?: CakeColorOption
  /** The item's category requires a pickup date + time (cakes) */
  requiresPickup: boolean
  problem: CartItemProblem | null
}

/** Resolves one cart line against the catalog (also used for the line being added on the product page). */
export function resolveCartLine(line: CartLine, product: Product | undefined, config: CakeConfig | null | undefined): CartItem {
  const base = { line, product, requiresPickup: product?.category?.requiresPickupSlot ?? false }
  if (!product) return { ...base, unitPrice: null, problem: 'unavailable' }

  const { cake } = line
  if (!cake) {
    // A cake must always come with options; a non-cake gets its plain price.
    if (product.category?.requiresCakeOptions) return { ...base, unitPrice: null, problem: 'optionsChanged' }
    return { ...base, unitPrice: toPrice(product.price), problem: null }
  }

  if (!config) return { ...base, unitPrice: null, problem: config === null ? 'optionsChanged' : null }

  const unitPrice = sizePrice(config, cake.size)
  const flavor = config.flavor.find((o) => o.id === cake.flavorId)
  const color = config.color.find((o) => o.id === cake.colorId)
  const messageColor = cake.message ? config.messageColor.find((o) => o.id === cake.messageColorId) : undefined
  const ok = unitPrice !== null && flavor && color && (!cake.message || messageColor)
  return { ...base, unitPrice, flavor, color, messageColor, problem: ok ? null : 'optionsChanged' }
}

/**
 * Cart lines + current catalog data:
 *
 *   const cart = useCartItems()
 *   cart.items     → [{ line, product, unitPrice, flavor, color, problem, … }]
 *   cart.count     → pieces in total ("Товары (2)")
 *   cart.total     → sum of the orderable lines
 *   cart.needsPickup → some item requires a pickup date/time
 */
export function useCartItems() {
  const lines = useCartStore((state) => state.lines)
  const products = useProducts()

  const cakeProductIds = [...new Set(lines.filter((l) => l.cake).map((l) => l.productId))]
  const configs = useQueries({
    queries: cakeProductIds.map((productId) => ({
      queryKey: catalogKeys.cakeConfig(productId),
      queryFn: () => catalogApi.getCakeConfig(productId),
    })),
  })

  const configsData = configs.map((q) => q.data)
  const configsKey = JSON.stringify(configs.map((q) => q.dataUpdatedAt))
  const configsPending = configs.some((q) => q.isPending)
  const configsError = configs.some((q) => q.isError)

  const items = useMemo<CartItem[]>(() => {
    if (!products.data) return []
    return lines.map((line) => {
      const product = products.data.find((p) => p.id === line.productId)
      const config = line.cake ? configsData[cakeProductIds.indexOf(line.productId)] : null
      return resolveCartLine(line, product, config)
    })
    // configsKey changes whenever one of the configs is (re)loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, products.data, configsKey])

  const orderable = items.filter((item) => !item.problem && item.unitPrice !== null)

  return {
    lines,
    items,
    isPending: lines.length > 0 && (products.isPending || configsPending),
    isError: products.isError || configsError,
    refetch: () => Promise.all([products.refetch(), ...configs.map((q) => q.refetch())]),
    /** Number of pieces (all lines, quantity included) */
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: orderable.reduce((sum, item) => sum + item.unitPrice! * item.line.quantity, 0),
    needsPickup: items.some((item) => item.requiresPickup && !item.problem),
    hasProblems: items.some((item) => item.problem !== null),
  }
}
