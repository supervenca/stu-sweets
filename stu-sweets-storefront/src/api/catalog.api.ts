import type { CakeConfig, CarouselSlide, Category, Product, SubCategory } from '@/types/api.types'
import { ApiError, http } from './httpClient'

export const catalogApi = {
  getCategories: () => http.get<Category[]>('/categories'),

  getSubCategories: () => http.get<SubCategory[]>('/sub-categories'),

  /** All products on sale (archived ones are already excluded by the API) */
  getProducts: () => http.get<Product[]>('/products'),

  /** Throws ApiError 404 if the product doesn't exist or is archived */
  getProduct: (id: number) => http.get<Product>(`/products/${id}`),

  /**
   * Cake options & size prices. `null` if the product has no cake config
   * (not a cake, or the admin hasn't configured it yet).
   */
  getCakeConfig: async (productId: number): Promise<CakeConfig | null> => {
    try {
      return await http.get<CakeConfig>(`/cake-config/${productId}`)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },
  /** Home banner images: only active slides, in admin order (filtered by the API) */
  getBannerSlides: () => http.get<CarouselSlide[]>('/carousel'),
}
