-- 4th cake size (22 pieces). Not used elsewhere in this migration, so it's safe inside the transaction.
ALTER TYPE "CakeSize" ADD VALUE 'XL';

-- Per-size prices replace per-size multipliers of the product price.
ALTER TABLE "CakeConfig"
  ADD COLUMN "smallPrice"  DECIMAL(10,2),
  ADD COLUMN "mediumPrice" DECIMAL(10,2),
  ADD COLUMN "largePrice"  DECIMAL(10,2),
  ADD COLUMN "xlPrice"     DECIMAL(10,2);

-- Existing (test) configs: price = product price x old multiplier; XL is not offered until set in the admin.
UPDATE "CakeConfig" c
SET "smallPrice"  = ROUND(p."price" * COALESCE(c."smallMultiplier", 1)::numeric, 2),
    "mediumPrice" = ROUND(p."price" * COALESCE(c."mediumMultiplier", 1)::numeric, 2),
    "largePrice"  = ROUND(p."price" * COALESCE(c."largeMultiplier", 1)::numeric, 2)
FROM "Product" p
WHERE p."id" = c."productId";

-- For a configured cake, Product.price is the catalog "from" price = its cheapest size (LEAST skips NULLs).
UPDATE "Product" p
SET "price" = LEAST(c."smallPrice", c."mediumPrice", c."largePrice", c."xlPrice")
FROM "CakeConfig" c
WHERE c."productId" = p."id"
  AND LEAST(c."smallPrice", c."mediumPrice", c."largePrice", c."xlPrice") IS NOT NULL;

ALTER TABLE "CakeConfig"
  DROP COLUMN "smallMultiplier",
  DROP COLUMN "mediumMultiplier",
  DROP COLUMN "largeMultiplier";
