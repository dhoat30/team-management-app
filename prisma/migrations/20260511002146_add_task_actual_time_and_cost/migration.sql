-- AlterTable
ALTER TABLE "ProjectTask" ADD COLUMN     "actualMinutes" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "hourlyRateCents" INTEGER NOT NULL DEFAULT 0;
