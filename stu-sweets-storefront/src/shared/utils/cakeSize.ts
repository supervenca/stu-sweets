import type { CakeConfig, CakeSize } from '@/types/api.types'
import { toPrice } from './format'

export const CAKE_SIZES: { size: CakeSize; priceField: keyof Pick<CakeConfig, 'smallPrice' | 'mediumPrice' | 'largePrice' | 'xlPrice'> }[] = [
  { size: 'SMALL', priceField: 'smallPrice' },
  { size: 'MEDIUM', priceField: 'mediumPrice' },
  { size: 'LARGE', priceField: 'largePrice' },
  { size: 'XL', priceField: 'xlPrice' },
]

export type OfferedSize = { size: CakeSize; price: number }

export function offeredSizes(config: CakeConfig): OfferedSize[] {
  return CAKE_SIZES.flatMap(({ size, priceField }) => {
    const price = toPrice(config[priceField])
    return price === null ? [] : [{ size, price }]
  })
}
export function sizePrice(config: CakeConfig, size: CakeSize): number | null {
  const entry = CAKE_SIZES.find((s) => s.size === size)
  return entry ? toPrice(config[entry.priceField]) : null
}
