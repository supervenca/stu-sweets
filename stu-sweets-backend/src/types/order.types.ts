import type { CakeSize } from "@prisma/client";

export interface OrderItemDto {
  productId: number;
  quantity: number;

  certificate?: boolean;

  // Options are referenced by their id from the product's CakeConfig lists.
  cakeConfig?: {
    size: CakeSize;
    flavorId: string;
    colorId: string;
    message?: string;
    messageColorId?: string;
  }
  
}

export interface CreateOrderDto {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  comment?: string;
  items: OrderItemDto[];
  pickupDate?: string; // ISO date
}

export interface UpdateOrderDto {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  comment?: string;
  status?: "PENDING" | "PAID" | "FULFILLED" | "CONFIRMED";
}

