/*
  Warnings:

  - You are about to drop the column `text` on the `CakeConfig` table. All the data in the column will be lost.
  - You are about to drop the column `textColor` on the `CakeConfig` table. All the data in the column will be lost.
  - The `flavor` column on the `CakeConfig` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `size` column on the `CakeConfig` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `color` column on the `CakeConfig` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "CakeConfig" DROP COLUMN "text",
DROP COLUMN "textColor",
ADD COLUMN     "messageColor" TEXT[],
DROP COLUMN "flavor",
ADD COLUMN     "flavor" TEXT[],
DROP COLUMN "size",
ADD COLUMN     "size" TEXT[],
DROP COLUMN "color",
ADD COLUMN     "color" TEXT[];
