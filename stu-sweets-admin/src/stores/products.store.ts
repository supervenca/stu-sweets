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
};

type CreateProductDto = LocalizedName & LocalizedDescription & {
  price: number;
  categoryId: number | null;
  subCategoryId?: number | null;
  isBestseller?: boolean;
  isCartRecommendation?: boolean;
  };

type ProductsState = {
  products: Product[];
  loading: boolean;
  error: string | null;

  fetchProducts: () => Promise<void>;
  createProduct: (data: CreateProductDto) => Promise<void>;
  updateProduct: (id: number, data: CreateProductDto) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  toggleBestseller: (id: number, value: boolean) => Promise<void>;
  toggleRecommendation: (id: number, value: boolean) => Promise<void>;
};

export const useProductsStore = create<ProductsState>((set) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/internal/products");
      set({ products: res.data, loading: false });
    } catch {
      set({ error: "Failed to load products", loading: false });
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
}));
