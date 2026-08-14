/*
  Warnings:

  - You are about to drop the column `certificate` on the `CakeConfig` table. All the data in the column will be lost.
  - You are about to drop the `CakeOption` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "CakeSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- DropForeignKey
ALTER TABLE "CakeOption" DROP CONSTRAINT "CakeOption_orderItemId_fkey";

-- AlterTable
ALTER TABLE "CakeConfig" DROP COLUMN "certificate";

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "certificate" BOOLEAN;

-- DropTable
DROP TABLE "CakeOption";

-- CreateTable
CREATE TABLE "OrderItemCakeConfig" (
    "id" SERIAL NOT NULL,
    "orderItemId" INTEGER NOT NULL,
    "size" "CakeSize",
    "flavor" TEXT,
    "color" TEXT,
    "messageColor" TEXT,

    CONSTRAINT "OrderItemCakeConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrderItemCakeConfig_orderItemId_key" ON "OrderItemCakeConfig"("orderItemId");

-- AddForeignKey
ALTER TABLE "OrderItemCakeConfig" ADD CONSTRAINT "OrderItemCakeConfig_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
