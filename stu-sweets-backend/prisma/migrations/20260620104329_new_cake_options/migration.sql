/*
  Warnings:

  - You are about to drop the column `name` on the `CakeOption` table. All the data in the column will be lost.
  - You are about to drop the column `stock` on the `Product` table. All the data in the column will be lost.
  - Added the required column `type` to the `CakeOption` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CakeOption" DROP COLUMN "name",
ADD COLUMN     "type" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "message" TEXT;

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "stock";

-- CreateTable
CREATE TABLE "CakeConfig" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "flavor" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "textColor" TEXT NOT NULL,
    "certificate" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CakeConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CakeSize" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "multiplier" DOUBLE PRECISION NOT NULL,
    "cakeConfigId" INTEGER NOT NULL,

    CONSTRAINT "CakeSize_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CakeConfig_productId_key" ON "CakeConfig"("productId");

-- AddForeignKey
ALTER TABLE "CakeConfig" ADD CONSTRAINT "CakeConfig_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CakeSize" ADD CONSTRAINT "CakeSize_cakeConfigId_fkey" FOREIGN KEY ("cakeConfigId") REFERENCES "CakeConfig"("id") ON DELETE CASCADE ON UPDATE CASCADE;
