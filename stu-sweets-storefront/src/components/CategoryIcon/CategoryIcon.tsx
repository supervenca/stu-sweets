import BirthdayCakeIcon from '@/assets/icons/birthday-cake.svg?react'
import CupcakeIcon from '@/assets/icons/cupcake.svg?react'
import GiftIcon from '@/assets/icons/gift.svg?react'
import WeddingRingsIcon from '@/assets/icons/wedding-rings.svg?react'
import type { Category } from '@/types/api.types'

type Props = {
  category: Pick<Category, 'nameEn'>
  className?: string
}

// Category icons are fixed on the storefront, not set in the admin
// (STOREFRONT_DECISIONS 2026-12-04). Matched by the English category name:
// wedding… → rings, dessert… → cupcake, cake… → cake, anything else → gift.
export default function CategoryIcon({ category, className }: Props) {
  const name = category.nameEn.toLowerCase()
  const Icon = name.includes('wedding')
    ? WeddingRingsIcon
    : name.includes('dessert')
      ? CupcakeIcon
      : name.includes('cake')
        ? BirthdayCakeIcon
        : GiftIcon
  return <Icon className={className} aria-hidden />
}
