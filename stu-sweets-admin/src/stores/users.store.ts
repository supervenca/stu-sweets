import { create } from "zustand";
import api from "../api/httpClient";
import { getApiErrorMessage } from "../shared/utils/apiError";

export interface User {
  id: number;
  email: string;
  name: string | null;
  role: "ADMIN" | "SUPER_ADMIN";
}

interface UsersState {
  users: User[];
  loading: boolean;

  fetchUsers: () => Promise<void>;
  createUser: (data: {
    email: string;
    password: string;
    name?: string;
    role: User["role"];
  }) => Promise<void>;
  updateUser: (
    id: number,
    data: Partial<{
      email: string;
      password: string;
      name: string;
      role: User["role"];
    }>
  ) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  loading: false,

  fetchUsers: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/internal/users");
      set({ users: res.data, loading: false });
    } catch (err) {
      set({ loading: false });
      throw new Error(getApiErrorMessage(err, "Failed to load users"));
    }
  },

  createUser: async (data) => {
    try {
      await api.post("/internal/users", data);
      await useUsersStore.getState().fetchUsers();
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to create user"));
    }
  },

  updateUser: async (id, data) => {
    try {
      await api.put(`/internal/users/${id}`, data);
      await useUsersStore.getState().fetchUsers();
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to update user"));
    }
  },

  deleteUser: async (id) => {
    try {
      await api.delete(`/internal/users/${id}`);
      set((state) => ({
        users: state.users.filter((u) => u.id !== id),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to delete user"));
    }
  },
}));