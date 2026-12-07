/** ISO date-time string, e.g. "2026-12-12T00:00:00.000Z" */
export type IsoDateTime = string
/** Decimal money value as sent by the API, e.g. "30" / "30.5" */
export type DecimalString = string

export type LocalizedName = {
  nameBg: string
  nameEn: string
  nameRu: string
}
//localized helpers
export type LocalizedDescription = {
  descriptionBg: string | null
  descriptionEn: string | null
  descriptionRu: string | null
}

export type Category = LocalizedName & {
  id: number
  requiresPickupSlot: boolean
  requiresCakeOptions: boolean
}

export type SubCategory = LocalizedName & {
  id: number
  categoryId: number
  category: Category
}

export type ProductImage = {
  id: number
  productId: number
  /** Relative path, e.g. "uploads/products/abc.jpg" → getImageUrl() */
  imageUrl: string
  sortOrder: number
  createdAt: IsoDateTime
}

export type Product = LocalizedName &
  LocalizedDescription & {
    id: number
    price: DecimalString
    createdAt: IsoDateTime
    categoryId: number | null
    subCategoryId: number | null
    isBestseller: boolean
    isCartRecommendation: boolean
    archivedAt: IsoDateTime | null // always null on the public API
    category: Category | null
    subCategory: Omit<SubCategory, 'category'> | null
    /** Sorted by sortOrder */
    images: ProductImage[]
  }

export type CarouselSlide = {
  id: number
  imageUrl: string
  sortOrder: number
  isActive: boolean
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export type CakeSize = 'SMALL' | 'MEDIUM' | 'LARGE' | 'XL'

export type CakeFlavorOption = LocalizedName & {
  id: string
}

export type CakeColorOption = CakeFlavorOption & {
  hex: string
}

export type CakeConfig = {
  id: number
  productId: number
  flavor: CakeFlavorOption[]
  color: CakeColorOption[]
  messageColor: CakeColorOption[]
  message: string | null
  smallPrice: DecimalString | null
  mediumPrice: DecimalString | null
  largePrice: DecimalString | null
  xlPrice: DecimalString | null
}

export type PickupTime = string

export type PickupDayStatus = 'AVAILABLE' | 'FULL' | 'UNAVAILABLE'

export type PickupCalendarDay = {
  /** "YYYY-MM-DD" */
  date: string
  capacity: number
  booked: number
  status: PickupDayStatus
  isSlotOverridden: boolean
  slotCapacity: number | null
  globalCapacity: number
  isAvailable: boolean
}

export type CreateOrderItem = {
  productId: number
  quantity: number
  certificate?: boolean
  cakeConfig?: {
    size: CakeSize
    flavorId: string
    colorId: string
    message?: string
    /** Required if `message` is set */
    messageColorId?: string
  }
}

export type CreateOrderPayload = {
  customerName: string
  customerEmail: string
  /** Optional on the API: "+" and digits only, at least 10 digits */
  customerPhone?: string
  comment?: string
  items: CreateOrderItem[]
  /**
   * Required (with pickupTime) if any item's category requiresPickupSlot.
   * Send the calendar day as UTC midnight: `${day.date}T00:00:00.000Z`.
   */
  pickupDate?: IsoDateTime
  pickupTime?: PickupTime
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PAID' | 'FULFILLED'

/** Trimmed order shape returned by POST /orders and GET /orders/:token */
export type PublicOrder = {
  id: number
  /** Use for the confirmation URL: /:lang/order/:publicToken */
  publicToken: string
  status: OrderStatus
  total: DecimalString
  createdAt: IsoDateTime
  comment: string | null
  customerName: string
  customerEmail: string
  customerPhone: string | null
  pickupSlot: { date: IsoDateTime } | null
  pickupTime: PickupTime | null
  items: {
    id: number
    productId: number
    /** Price per unit at order time */
    price: DecimalString
    quantity: number
    certificate: boolean | null
    /** Snapshot of the chosen options with all translations */
    cakeConfig: {
      size: CakeSize | null
      flavor: CakeFlavorOption | null
      color: CakeColorOption | null
      message: string | null
      messageColor: CakeColorOption | null
    } | null
    product: LocalizedName & {
      id: number
      /** First image only */
      images: { imageUrl: string }[]
    }
  }[]
}
