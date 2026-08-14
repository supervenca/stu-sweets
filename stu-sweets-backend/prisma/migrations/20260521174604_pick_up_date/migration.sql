-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "requiresPickupSlot" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "pickupSlotId" INTEGER;

-- CreateTable
CREATE TABLE "PickupSlot" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "maxCakeQuantity" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PickupSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BakerySettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "defaultDailyCakeCapacity" INTEGER NOT NULL DEFAULT 10,
    "minPreparationDays" INTEGER NOT NULL DEFAULT 2,

    CONSTRAINT "BakerySettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PickupSlot_date_key" ON "PickupSlot"("date");

-- CreateIndex
CREATE INDEX "Order_pickupSlotId_idx" ON "Order"("pickupSlotId");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_pickupSlotId_fkey" FOREIGN KEY ("pickupSlotId") REFERENCES "PickupSlot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
