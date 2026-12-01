-- 1. Order.publicToken: unguessable id for the public GET /orders/:token endpoint.
--    The volatile default is evaluated per row, so existing orders get their own token.
ALTER TABLE "Order" ADD COLUMN "publicToken" UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX "Order_publicToken_key" ON "Order"("publicToken");

-- 2. Translations (BG/EN/RU). Existing single-language values are test data,
--    so they are copied into all three languages to keep everything working.

-- Category.name -> nameBg / nameEn / nameRu (each unique)
ALTER TABLE "Category" ADD COLUMN "nameBg" TEXT, ADD COLUMN "nameEn" TEXT, ADD COLUMN "nameRu" TEXT;
UPDATE "Category" SET "nameBg" = "name", "nameEn" = "name", "nameRu" = "name";
ALTER TABLE "Category"
  ALTER COLUMN "nameBg" SET NOT NULL,
  ALTER COLUMN "nameEn" SET NOT NULL,
  ALTER COLUMN "nameRu" SET NOT NULL;
DROP INDEX "Category_name_key";
ALTER TABLE "Category" DROP COLUMN "name";
CREATE UNIQUE INDEX "Category_nameBg_key" ON "Category"("nameBg");
CREATE UNIQUE INDEX "Category_nameEn_key" ON "Category"("nameEn");
CREATE UNIQUE INDEX "Category_nameRu_key" ON "Category"("nameRu");

-- SubCategory.name -> nameBg / nameEn / nameRu
ALTER TABLE "SubCategory" ADD COLUMN "nameBg" TEXT, ADD COLUMN "nameEn" TEXT, ADD COLUMN "nameRu" TEXT;
UPDATE "SubCategory" SET "nameBg" = "name", "nameEn" = "name", "nameRu" = "name";
ALTER TABLE "SubCategory"
  ALTER COLUMN "nameBg" SET NOT NULL,
  ALTER COLUMN "nameEn" SET NOT NULL,
  ALTER COLUMN "nameRu" SET NOT NULL;
ALTER TABLE "SubCategory" DROP COLUMN "name";

-- Product.name / description -> per-language columns
ALTER TABLE "Product"
  ADD COLUMN "nameBg" TEXT, ADD COLUMN "nameEn" TEXT, ADD COLUMN "nameRu" TEXT,
  ADD COLUMN "descriptionBg" TEXT, ADD COLUMN "descriptionEn" TEXT, ADD COLUMN "descriptionRu" TEXT;
UPDATE "Product" SET
  "nameBg" = "name", "nameEn" = "name", "nameRu" = "name",
  "descriptionBg" = "description", "descriptionEn" = "description", "descriptionRu" = "description";
ALTER TABLE "Product"
  ALTER COLUMN "nameBg" SET NOT NULL,
  ALTER COLUMN "nameEn" SET NOT NULL,
  ALTER COLUMN "nameRu" SET NOT NULL;
ALTER TABLE "Product" DROP COLUMN "name", DROP COLUMN "description";

-- CakeConfig option lists: TEXT[] -> JSONB array of translated options with a stable id.
-- Colors also get a hex value for the storefront swatch; old data has none, so a
-- neutral grey placeholder is used — set real colors in the admin panel.
ALTER TABLE "CakeConfig"
  ADD COLUMN "flavor_new" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "color_new" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "messageColor_new" JSONB NOT NULL DEFAULT '[]';
UPDATE "CakeConfig" SET
  "flavor_new" = COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', gen_random_uuid()::text, 'nameBg', v, 'nameEn', v, 'nameRu', v) ORDER BY ord)
    FROM unnest("flavor") WITH ORDINALITY AS t(v, ord)), '[]'::jsonb),
  "color_new" = COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', gen_random_uuid()::text, 'nameBg', v, 'nameEn', v, 'nameRu', v, 'hex', '#CCCCCC') ORDER BY ord)
    FROM unnest("color") WITH ORDINALITY AS t(v, ord)), '[]'::jsonb),
  "messageColor_new" = COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', gen_random_uuid()::text, 'nameBg', v, 'nameEn', v, 'nameRu', v, 'hex', '#CCCCCC') ORDER BY ord)
    FROM unnest("messageColor") WITH ORDINALITY AS t(v, ord)), '[]'::jsonb);
ALTER TABLE "CakeConfig" DROP COLUMN "flavor", DROP COLUMN "color", DROP COLUMN "messageColor";
ALTER TABLE "CakeConfig" RENAME COLUMN "flavor_new" TO "flavor";
ALTER TABLE "CakeConfig" RENAME COLUMN "color_new" TO "color";
ALTER TABLE "CakeConfig" RENAME COLUMN "messageColor_new" TO "messageColor";
ALTER TABLE "CakeConfig"
  ALTER COLUMN "flavor" DROP DEFAULT,
  ALTER COLUMN "color" DROP DEFAULT,
  ALTER COLUMN "messageColor" DROP DEFAULT;

-- OrderItemCakeConfig snapshots: TEXT -> JSONB snapshot of the chosen option.
ALTER TABLE "OrderItemCakeConfig"
  ALTER COLUMN "flavor" TYPE JSONB USING CASE WHEN "flavor" IS NULL THEN NULL ELSE jsonb_build_object(
    'id', gen_random_uuid()::text, 'nameBg', "flavor", 'nameEn', "flavor", 'nameRu', "flavor") END,
  ALTER COLUMN "color" TYPE JSONB USING CASE WHEN "color" IS NULL THEN NULL ELSE jsonb_build_object(
    'id', gen_random_uuid()::text, 'nameBg', "color", 'nameEn', "color", 'nameRu', "color", 'hex', '#CCCCCC') END,
  ALTER COLUMN "messageColor" TYPE JSONB USING CASE WHEN "messageColor" IS NULL THEN NULL ELSE jsonb_build_object(
    'id', gen_random_uuid()::text, 'nameBg', "messageColor", 'nameEn', "messageColor", 'nameRu', "messageColor", 'hex', '#CCCCCC') END;
