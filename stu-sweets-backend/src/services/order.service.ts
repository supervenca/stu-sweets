import prisma from "../prisma/client.js";
import { Prisma, Product, CakeConfig } from "@prisma/client";
import type { CakeColorOption, CakeFlavorOption } from "../types/cakeConfig.types.js";
import { broadcastNewOrder, broadcastOrderUpdated, broadcastOrderDeleted } from "../ws/wsBroadcast.js";
import { CreateOrderDto, UpdateOrderDto, OrderItemDto } from "../types/order.types.js";
import { HttpError } from "../utils/httpError.js";
import { cakeSizePrice } from "../utils/cakeSize.js";
import { validatePickupDate } from "./pickup.service.js";

export async function getAllOrders() {
  const orders = await prisma.order.findMany({
    include: {
      pickupSlot: true,
      items: {
  include: {
    product: {
      include: {
        category: true
      }
    },
    cakeConfig: true
  },
},
      invoices: true
    },
  });

  return orders.map((order) => ({
    ...order,
    invoiceExists: !!order.invoices,
  }));
}

export async function getOrderById(id: number) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      pickupSlot: true,
      items: {
        include: {
          product: {
            include: {
              category: true
            }
          },
          cakeConfig: true
        },
      },
    },
  });
}

// What the customer-facing API returns for an order: no internal links
// (clientId, pickupSlotId, invoices) — only what the customer needs to see.
const publicOrderSelect = {
  id: true,
  publicToken: true,
  status: true,
  total: true,
  createdAt: true,
  comment: true,
  customerName: true,
  customerEmail: true,
  customerPhone: true,
  pickupSlot: { select: { date: true } },
  pickupTime: true,
  items: {
    select: {
      id: true,
      productId: true,
      price: true,
      quantity: true,
      certificate: true,
      cakeConfig: {
        select: {
          size: true,
          flavor: true,
          color: true,
          message: true,
          messageColor: true,
        },
      },
      product: {
        select: {
          id: true,
          nameBg: true,
          nameEn: true,
          nameRu: true,
          images: {
            orderBy: { sortOrder: "asc" },
            take: 1,
            select: { imageUrl: true },
          },
        },
      },
    },
  },
} satisfies Prisma.OrderSelect;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getOrderByPublicToken(token: string) {
  // publicToken is a uuid column — a malformed value would make Postgres throw.
  if (!UUID_RE.test(token)) return null;

  return prisma.order.findUnique({
    where: { publicToken: token },
    select: publicOrderSelect,
  });
}

type ProductWithCakeConfig = Product & {
  category: { requiresCakeOptions: boolean } | null;
  cakeConfig: CakeConfig | null;
};

// Cakes are priced per size from the product's CakeConfig (the product's own
// price is only the catalog "from" price); everything else uses the product price.
function calculateOrderItemPrice(
  product: ProductWithCakeConfig,
  item: OrderItemDto
) {
  if (!product.category?.requiresCakeOptions || !item.cakeConfig) {
    return Number(product.price);
  }

  const price = product.cakeConfig
    ? cakeSizePrice(product.cakeConfig, item.cakeConfig.size)
    : null;

  if (price == null) {
    throw new HttpError(
      400,
      `Size ${item.cakeConfig.size} is not available for product ${product.id}`
    );
  }

  return price;
}

// CakeConfig option lists are JSON columns (see cakeConfig.types.ts).
function optionsOf<T>(value: Prisma.JsonValue | undefined): T[] {
  return Array.isArray(value) ? (value as unknown as T[]) : [];
}

// Проверяет выбранные опции торта и возвращает их снимки (snapshot) для заказа.
// Витрина присылает id опций; в заказ сохраняется сама опция со всеми переводами,
// чтобы последующие правки CakeConfig товара не меняли уже оформленный заказ.
function resolveOrderItemCakeConfig(
  product: ProductWithCakeConfig,
  item: OrderItemDto
) {
  if (!product.category?.requiresCakeOptions) {
    if (item.cakeConfig) {
      throw new HttpError(
        400,
        `Product ${product.id} does not support cake options`
      );
    }
    return null;
  }

  if (!item.cakeConfig) {
    throw new HttpError(
      400,
      `Cake configuration is required for product ${product.id}`
    );
  }

  const { size, flavorId, colorId, message, messageColorId } = item.cakeConfig;
  const config = product.cakeConfig;

  if (!config) {
    throw new HttpError(400, `Product ${product.id} has no cake options configured`);
  }

  const flavors = optionsOf<CakeFlavorOption>(config?.flavor);
  const colors = optionsOf<CakeColorOption>(config?.color);
  if (flavors.length === 0 || colors.length === 0) {
    throw new HttpError(400, `Product ${product.id} is not available to order yet (no flavors or colors set up)`);
  }

  const flavor = flavors.find((o) => o.id === flavorId);
  if (!flavor) {
    throw new HttpError(400, `Invalid flavor: ${flavorId}`);
  }

  const color = colors.find((o) => o.id === colorId);
  if (!color) {
    throw new HttpError(400, `Invalid color: ${colorId}`);
  }

  // если нет текста, то цвет текста не нужен
  const trimmedMessage = message?.trim();
  let messageColor: CakeColorOption | null = null;

  if (trimmedMessage) {
    // если есть текст, то цвет текста обязателен и должен быть из списка разрешённых
    if (!messageColorId) {
      throw new HttpError(
        400,
        "Message color is required when message is provided"
      );
    }

    messageColor =
      optionsOf<CakeColorOption>(config?.messageColor).find((o) => o.id === messageColorId) ?? null;

    if (!messageColor) {
      throw new HttpError(400, `Invalid message color: ${messageColorId}`);
    }
  }

  return {
    size,
    flavor,
    color,
    message: trimmedMessage || null,
    messageColor: messageColor ?? Prisma.DbNull,
  };
}

export async function createOrder(data: CreateOrderDto) {
  return prisma.$transaction(async (tx) => {
    // Получаем продукты из БД
    const productIds = data.items.map((i) => i.productId);

    const products = await tx.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
      include: {
        category: true,
        cakeConfig: true,
      },
    });

    const productsMap = new Map(products.map((p) => [p.id, p]));

    // Проверяем items и формируем данные для заказа
    const itemsData = data.items.map((item) => {
      const product = productsMap.get(item.productId);

      if (!product) {
        throw new HttpError(404, `Product ${item.productId} not found`);
      }
      if (product.archivedAt) {
        throw new HttpError(400, `Product ${item.productId} is no longer available`);
      }
      const cakeConfig = resolveOrderItemCakeConfig(product, item);
      const finalPrice = calculateOrderItemPrice(product, item);

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: finalPrice,
        certificate: item.certificate ?? false,

        cakeConfig: cakeConfig ? { create: cakeConfig } : undefined,
      };
    });

    // Проверяем, есть ли товары requiring pickup
    const pickupItems = data.items.filter((item) => {
      const product = productsMap.get(item.productId);

      return product?.category?.requiresPickupSlot;
    });

    const totalPickupQuantity = pickupItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const requiresPickup = totalPickupQuantity > 0;

    // Pickup slot logic
    let pickupSlotId: number | null = null;

    if (requiresPickup) {
      if (!data.pickupDate) {
        throw new HttpError(400, "Pickup date is required");
      }

      if (!data.pickupTime) {
        throw new HttpError(400, "Pickup time is required");
      }

      const date = new Date(data.pickupDate);

      if (isNaN(date.getTime())) {
        throw new HttpError(400, "Invalid pickup date");
      }

      await validatePickupDate(date, totalPickupQuantity);

      const slot = await tx.pickupSlot.upsert({
        where: {
          date,
        },
        update: {},
        create: {
          date,
        },
      });

      pickupSlotId = slot.id;
    }

    // Считаем total
    const total = itemsData.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    // Ищем клиента
    let client = await tx.client.findFirst({
      where: {
        customerEmail: data.customerEmail,
      },
    });

    // Проверка blacklist
    if (client?.blacklist) {
      throw new HttpError(403, "Client is blacklisted");
    }

    // Если клиента нет — создаем
    if (!client) {
      client = await tx.client.create({
        data: {
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
        },
      });
    } else {
      // Обновляем данные клиента
      client = await tx.client.update({
        where: {
          id: client.id,
        },
        data: {
          customerName: data.customerName,
          customerPhone: data.customerPhone,
        },
      });
    }

    // Создание заказа
    const order = await tx.order.create({
      data: {
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone ?? null,
        comment: data.comment ?? null,
        total,
        pickupSlotId,
        // date and time only make sense for orders with a pickup-slot item
        pickupTime: requiresPickup ? data.pickupTime : null,
        clientId: client.id,
        items: {
          create: itemsData,
        },
      },
      select: publicOrderSelect,
    });

    //console.log("order created, sending WS event", order.id);
    broadcastNewOrder(order.id, order.createdAt);

    return order;
  });
}

export async function updateOrder(id: number, data: UpdateOrderDto) {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        select: { clientId: true },
      });

      if (!existing) {
        throw new HttpError(404, "Order not found");
      }

      if (existing.clientId != null) {
        const clientUpdateData: any = {};

        if (data.customerName !== undefined) {
          clientUpdateData.customerName = data.customerName;
        }
        if (data.customerEmail !== undefined) {
          clientUpdateData.customerEmail = data.customerEmail;
        }
        if (data.customerPhone !== undefined) {
          clientUpdateData.customerPhone = data.customerPhone;
        }

        if (Object.keys(clientUpdateData).length > 0) {
          await tx.client.update({
            where: { id: existing.clientId },
            data: clientUpdateData,
          });
        }
      }

      const updated = await tx.order.update({
        where: { id },
        data: {
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          comment: data.comment,
          status: data.status,
        },
        include: {
          items: {
            include: { product: true, cakeConfig: true },
          },
        },
      });

      broadcastOrderUpdated(updated.id, updated.status);

      return updated;
    });
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Order not found");
    }
    throw e;
  }
}

export async function deleteOrder(id: number) {
  try {
    const deleted = await prisma.order.delete({ where: { id } });

    broadcastOrderDeleted(deleted.id);

    return deleted;
  } catch (e: any) {
    if (e.code === "P2025") {
      throw new HttpError(404, "Order not found");
    }
    throw e;
  }
}

//Пересчет total заказа
// async function recalculateOrderTotal(tx: any, orderId: number) {
//   const items = await tx.orderItem.findMany({ where: { orderId } });
//   const total = items.reduce((sum: number, i: any) => sum + i.price * i.quantity, 0);
//   await tx.order.update({ where: { id: orderId }, data: { total } });
// }