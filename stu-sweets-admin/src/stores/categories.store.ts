import { create } from "zustand";
import api from "../api/httpClient";
import { getApiErrorMessage } from "../shared/utils/apiError";
import type { LocalizedName } from "../types/translations.types";

export type Category = LocalizedName & {
  id: number;
  requiresPickupSlot: boolean;
  requiresCakeOptions: boolean;
};

type CategoriesState = {
  categories: Category[];
  loading: boolean;
  error: string | null;

  fetchCategories: () => Promise<void>;
  createCategory: (name: LocalizedName, requiresPickupSlot: boolean, requiresCakeOptions: boolean) => Promise<void>;
  updateCategory: (
  id: number,
  data: Partial<LocalizedName> & {
    requiresPickupSlot?: boolean;
    requiresCakeOptions?: boolean;
  }
) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
};

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],
  loading: false,
  error: null,

  fetchCategories: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/categories");
      set({ categories: res.data, loading: false });
    } catch {
      set({ error: "Failed to load categories", loading: false });
    }
  },

  createCategory: async (name: LocalizedName, requiresPickupSlot: boolean, requiresCakeOptions: boolean) => {
    try {
      const res = await api.post("/internal/categories", { ...name, requiresPickupSlot, requiresCakeOptions });
      set((state) => ({
        categories: [...state.categories, res.data],
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to create category"));
    }
  },

  updateCategory: async (id: number, data: Partial<LocalizedName> & {
    requiresPickupSlot?: boolean;
    requiresCakeOptions?: boolean;
  }) => {
    try {
      const res = await api.patch(`/internal/categories/${id}`, data);
      set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? res.data : c
        ),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to update category"));
    }
  },

  deleteCategory: async (id: number) => {
    try {
      await api.delete(`/internal/categories/${id}`);
      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to delete category"));
    }
  },
}));
