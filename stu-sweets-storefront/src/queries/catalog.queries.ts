import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { catalogApi } from '@/api/catalog.api'
import type { Category, Product, SubCategory } from '@/types/api.types'

// Data hooks for pages/components: `const { data, isPending, isError } = useProducts()`.
// Each hook = one request, cached and shared between all components that use it.

export const catalogKeys = {
  categories: ['categories'] as const,
  subCategories: ['subCategories'] as const,
  products: ['products'] as const,
  product: (id: number) => ['products', id] as const,
  cakeConfig: (productId: number) => ['cakeConfig', productId] as const,
  bannerSlides: ['bannerSlides'] as const,
}

export function useCategories() {
  return useQuery({ queryKey: catalogKeys.categories, queryFn: catalogApi.getCategories })
}

export function useSubCategories() {
  return useQuery({ queryKey: catalogKeys.subCategories, queryFn: catalogApi.getSubCategories })
}

/** Whole catalog (no pagination in the API) */
export function useProducts() {
  return useQuery({ queryKey: catalogKeys.products, queryFn: catalogApi.getProducts })
}

/**
 * One product. If the catalog is already loaded (came from a listing page),
 * the product is shown instantly from it while the fresh copy loads.
 */
export function useProduct(id: number) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: catalogKeys.product(id),
    queryFn: () => catalogApi.getProduct(id),
    enabled: Number.isInteger(id) && id > 0,
    placeholderData: () =>
      queryClient.getQueryData<Product[]>(catalogKeys.products)?.find((product) => product.id === id),
  })
}

/** Cake options & size prices; `data` is null for products without a cake config. */
export function useCakeConfig(productId: number, { enabled = true } = {}) {
  return useQuery({
    queryKey: catalogKeys.cakeConfig(productId),
    queryFn: () => catalogApi.getCakeConfig(productId),
    enabled: enabled && Number.isInteger(productId) && productId > 0,
  })
}

export function useBannerSlides() {
  return useQuery({ queryKey: catalogKeys.bannerSlides, queryFn: catalogApi.getBannerSlides })
}

export type CategoryWithSubCategories = Category & { subCategories: SubCategory[] }

/**
 * Categories with their subcategories (header menu, catalog side navigation).
 * Combines two requests; `isPending` until both have loaded.
 */
export function useCategoryTree() {
  const categories = useCategories()
  const subCategories = useSubCategories()

  const data = useMemo<CategoryWithSubCategories[] | undefined>(() => {
    if (!categories.data || !subCategories.data) return undefined
    return categories.data.map((category) => ({
      ...category,
      subCategories: subCategories.data.filter((sub) => sub.categoryId === category.id),
    }))
  }, [categories.data, subCategories.data])

  return {
    data,
    isPending: categories.isPending || subCategories.isPending,
    isError: categories.isError || subCategories.isError,
    refetch: () => Promise.all([categories.refetch(), subCategories.refetch()]),
  }
}
