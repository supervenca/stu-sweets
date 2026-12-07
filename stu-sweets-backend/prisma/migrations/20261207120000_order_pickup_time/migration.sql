-- Pickup interval chosen by the customer (same fixed list every day, see src/utils/pickupTime.ts)
ALTER TABLE "Order" ADD COLUMN "pickupTime" TEXT;
