/*
  Warnings:

  - Made the column `slug` on table `schools` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "schools" ALTER COLUMN "slug" SET NOT NULL;
