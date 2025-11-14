-- CreateEnum
CREATE TYPE "FoodType" AS ENUM ('VEG', 'NON_VEG', 'EGG');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CuisineType" ADD VALUE 'SOUTH_INDIAN';
ALTER TYPE "CuisineType" ADD VALUE 'NORTH_INDIAN';
ALTER TYPE "CuisineType" ADD VALUE 'KOREAN';
ALTER TYPE "CuisineType" ADD VALUE 'BAKERY';
ALTER TYPE "CuisineType" ADD VALUE 'BEVERAGES';

-- AlterTable
ALTER TABLE "menu_items" ADD COLUMN     "foodType" "FoodType" NOT NULL DEFAULT 'VEG',
ADD COLUMN     "rating" DECIMAL(3,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalRatings" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "menu_item_ratings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "menuItemId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "menu_item_ratings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "menu_item_ratings_userId_menuItemId_key" ON "menu_item_ratings"("userId", "menuItemId");

-- AddForeignKey
ALTER TABLE "menu_item_ratings" ADD CONSTRAINT "menu_item_ratings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menu_item_ratings" ADD CONSTRAINT "menu_item_ratings_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
