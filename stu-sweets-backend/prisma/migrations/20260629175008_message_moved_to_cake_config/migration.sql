/*
  Warnings:

  - You are about to drop the column `message` on the `OrderItem` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CakeConfig" ADD COLUMN     "message" TEXT;

-- AlterTable
ALTER TABLE "OrderItem" DROP COLUMN "message";

-- AlterTable
ALTER TABLE "OrderItemCakeConfig" ADD COLUMN     "message" TEXT;
