-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "isBestseller" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isCartRecommendation" BOOLEAN NOT NULL DEFAULT false;
