/*
  Warnings:

  - You are about to drop the column `unitPrice` on the `Vegetable` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[currentPriceId]` on the table `Vegetable` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Vegetable" DROP COLUMN "unitPrice",
ADD COLUMN     "currentPriceId" INTEGER;

-- CreateTable
CREATE TABLE "Price" (
    "id" SERIAL NOT NULL,
    "unitPrice" DECIMAL(18,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vegetableId" INTEGER NOT NULL,

    CONSTRAINT "Price_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Price_vegetableId_createdAt_idx" ON "Price"("vegetableId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Vegetable_currentPriceId_key" ON "Vegetable"("currentPriceId");

-- AddForeignKey
ALTER TABLE "Vegetable" ADD CONSTRAINT "Vegetable_currentPriceId_fkey" FOREIGN KEY ("currentPriceId") REFERENCES "Price"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Price" ADD CONSTRAINT "Price_vegetableId_fkey" FOREIGN KEY ("vegetableId") REFERENCES "Vegetable"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
