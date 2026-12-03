-- This is an empty migration
ALTER TABLE "Vegetable"
ADD CONSTRAINT "check_vegetable_quantity"
CHECK(
    "importQuantity" >= "soldQuantity"
    AND "importQuantity" >= 0
    AND "soldQuantity" >= 0
);