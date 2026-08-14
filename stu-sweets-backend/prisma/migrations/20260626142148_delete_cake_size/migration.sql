/*
  Warnings:

  - You are about to drop the `CakeSize` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "CakeSize" DROP CONSTRAINT "CakeSize_cakeConfigId_fkey";

-- AlterTable
ALTER TABLE "CakeConfig" ADD COLUMN     "largeMultiplier" DOUBLE PRECISION,
ADD COLUMN     "mediumMultiplier" DOUBLE PRECISION,
ADD COLUMN     "smallMultiplier" DOUBLE PRECISION;

-- DropTable
DROP TABLE "CakeSize";
