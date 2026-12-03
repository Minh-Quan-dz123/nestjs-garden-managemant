/*
  Warnings:

  - A unique constraint covering the columns `[gardenId,name]` on the table `Vegetable` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Vegetable_gardenId_name_key" ON "Vegetable"("gardenId", "name");
