import { create } from "zustand";
import api from "../api/httpClient";
import { getApiErrorMessage } from "../shared/utils/apiError";
import type { LocalizedDescription, LocalizedName } from "../types/translations.types";

export type ProductImage = {
  id: number;
  imageUrl: string;
  sortOrder: number;
};

export type Product = LocalizedName & LocalizedDescription & {
  id: number;
  price: number;
  images: ProductImage[];
  categoryId: number | null;
  category?: LocalizedName & {
    id: number;
    requiresCakeOptions: boolean;
  };
  subCategoryId?: number | null;
  subCategory?: LocalizedName & {
    id: number;
  };
  isBestseller?: boolean;
  isCartRecommendation?: boolean;
  // set when the product was "deleted" but already appears in orders
  archivedAt?: string | null;
  // present once a cake has its sizes configured — its price is then the
  // cheapest size price, maintained by the backend (read-only here).
  // flavor/color: an empty list means the cake can't be ordered yet.
  cakeConfig?: { id: number; flavor?: unknown[]; color?: unknown[] } | null;
};

type CreateProductDto = LocalizedName & LocalizedDescription & {
  price: number;
  categoryId: number | null;
  subCategoryId?: number | null;
  isBestseller?: boolean;
  isCartRecommendation?: boolean;
  };

type ProductsState = {
  // active products only — archived ones are kept separately
  products: Product[];
  loading: boolean;
  error: string | null;

  archivedProducts: Product[];
  archivedLoading: boolean;

  fetchProducts: () => Promise<void>;
  fetchArchivedProducts: () => Promise<void>;
  createProduct: (data: CreateProductDto) => Promise<void>;
  // `price` is omitted for configured cakes (the backend derives it)
  updateProduct: (id: number, data: Partial<CreateProductDto>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  // hides the product from the storefront (the only way for an ordered product)
  archiveProduct: (id: number) => Promise<void>;
  restoreProduct: (id: number) => Promise<void>;
  toggleBestseller: (id: number, value: boolean) => Promise<void>;
  toggleRecommendation: (id: number, value: boolean) => Promise<void>;
};

export const useProductsStore = create<ProductsState>((set) => ({
  products: [],
  loading: false,
  error: null,

  archivedProducts: [],
  archivedLoading: false,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/internal/products");
      set({ products: res.data, loading: false });
    } catch {
      set({ error: "Failed to load products", loading: false });
    }
  },

  fetchArchivedProducts: async () => {
    set({ archivedLoading: true, error: null });
    try {
      const res = await api.get("/internal/products", { params: { archived: true } });
      set({ archivedProducts: res.data, archivedLoading: false });
    } catch {
      set({ error: "Failed to load archived products", archivedLoading: false });
    }
  },

  createProduct: async (data) => {
    try {
      const res = await api.post("/internal/products", data);
      set((state) => ({
        products: [...state.products, res.data],
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to create product"));
    }
  },

  updateProduct: async (id, data) => {
    try {
      const res = await api.patch(`/internal/products/${id}`, data);
      set((state) => ({
        products: state.products.map((p) =>
          p.id === id ? { ...p, ...res.data } : p
        ),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to update product"));
    }
  },

  toggleBestseller: async (id: number, value: boolean) => {
  try {
    const res = await api.patch(
      `/internal/products/${id}`,
      {
        isBestseller: value,
      }
    );

    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...p, ...res.data } : p
      ),
    }));
  } catch (err) {
    throw new Error(getApiErrorMessage(err, "Failed to update bestseller status"));
  }
},

  toggleRecommendation: async (id: number, value: boolean) => {
    try {
      const res = await api.patch(
        `/internal/products/${id}`,
        {
          isCartRecommendation: value,
        }
      );

      set((state) => ({
        products: state.products.map((p) =>
          p.id === id ? { ...p, ...res.data } : p
        ),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to update recommendation"));
    }
  },

  deleteProduct: async (id) => {
    try {
      await api.delete(`/internal/products/${id}`);
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to delete product"));
    }
  },

  archiveProduct: async (id) => {
    try {
      const res = await api.post(`/internal/products/${id}/archive`);
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
        archivedProducts: [
          res.data,
          ...state.archivedProducts.filter((p) => p.id !== id),
        ],
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to archive product"));
    }
  },

  restoreProduct: async (id) => {
    try {
      const res = await api.post(`/internal/products/${id}/restore`);
      set((state) => ({
        archivedProducts: state.archivedProducts.filter((p) => p.id !== id),
        products: [...state.products.filter((p) => p.id !== id), res.data].sort(
          (a, b) => a.id - b.id
        ),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to restore product"));
    }
  },
}));
