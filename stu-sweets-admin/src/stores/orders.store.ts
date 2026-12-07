import { create } from "zustand";
import api from "../api/httpClient";
import { getApiErrorMessage } from "../shared/utils/apiError";
import { getAuthToken } from "../shared/utils/authToken";
import type { LocalizedName } from "../types/translations.types";
import type { CakeColorOption, CakeFlavorOption } from "../types/cakeConfig.types";
import type { CakeSize } from "../shared/utils/cakeSize";

export interface OrderItem {
  id: number;
  productId: number;
  quantity: number;
  price: number;
  certificate: boolean;
  product?: LocalizedName & {
    id: number;
    price: number;
    category?: LocalizedName & {
      id: number;
      requiresCakeOptions: boolean;
    };
  };
  // Snapshot of the options chosen at order time.
  cakeConfig?: {
    size?: CakeSize;
    flavor?: CakeFlavorOption | null;
    color?: CakeColorOption | null;
    message?: string | null;
    messageColor?: CakeColorOption | null;
  };
}

export interface Order {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  comment?: string;
  status: "PENDING" | "CONFIRMED" | "PAID" | "FULFILLED";
  total: number;
  createdAt: string;
  items: OrderItem[];
  pickupSlot?: {
    id: number;
    date: string;
  } | null;
  // pickup interval like "14:00-15:00"; null for older orders / orders without pickup
  pickupTime?: string | null;
}

type OrdersState = {
  orders: Order[];
  loading: boolean;
  error: string | null;

  fetchOrders: () => Promise<void>;
  updateOrder: (id: number, data: Partial<Order>) => Promise<void>;
  deleteOrder: (id: number) => Promise<void>;
  connectOrdersSocket: () => void;
  disconnectOrdersSocket: () => void;
};

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let manualClose = false;

export const useOrdersStore = create<OrdersState>((set, get) => ({
  orders: [],
  loading: false,
  error: null,

  fetchOrders: async () => {
    set({ loading: true, error: null });

    try {
      const res = await api.get("/internal/orders");

      const sorted = res.data
        .map((o: Order) => ({
          ...o,
        }))
        .sort((a: Order, b: Order) => a.id - b.id);

      set({
        orders: sorted,
        loading: false,
      });
    } catch (err) {
      set({
        error: getApiErrorMessage(err, "Failed to load orders"),
        loading: false,
      });
    }
  },

  updateOrder: async (id, data) => {
    try {
      await api.put(`/internal/orders/${id}`, data);

      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? { ...o, ...data } : o)),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to update order"));
    }
  },

  deleteOrder: async (id) => {
    try {
      await api.delete(`/internal/orders/${id}`);

      set((state) => ({
        orders: state.orders.filter((o) => o.id !== id),
      }));
    } catch (err) {
      throw new Error(getApiErrorMessage(err, "Failed to delete order"));
    }
  },

  connectOrdersSocket: () => {
    if (socket && socket.readyState === WebSocket.OPEN) return;
    manualClose = false;

    const wsBaseUrl = import.meta.env.VITE_WS_URL;
    const token = getAuthToken();
    // Browsers that block the cross-site auth cookie (Safari/iOS ITP) never send it
    // during the WS handshake either, and the WebSocket API can't set custom headers,
    // so the token is passed as a query param instead — wsAuth.ts accepts either.
    const wsUrl = token
      ? `${wsBaseUrl}/ws/admin?token=${encodeURIComponent(token)}`
      : `${wsBaseUrl}/ws/admin`;
    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      get().fetchOrders();
    };

    socket.onmessage = async (event) => {
      try {
        const message = JSON.parse(event.data);

        if (
          message.event === "order.created" ||
          message.event === "order.updated" ||
          message.event === "order.deleted"
        ) {
          await get().fetchOrders();
        }
      } catch (err) {
        console.error("Invalid WS message", err);
      }
    };

    socket.onclose = () => {
      if (manualClose) return;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      reconnectTimer = setTimeout(() => {
        get().connectOrdersSocket();
      }, 3000);
    };

    socket.onerror = () => {
      socket?.close();
    };
  },

  disconnectOrdersSocket: () => {
    manualClose = true;

    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    if (socket) {
      socket.close();
      socket = null;
    }
  },
}));