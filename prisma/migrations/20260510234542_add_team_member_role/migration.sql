-- CreateEnum
CREATE TYPE "TeamMemberRole" AS ENUM ('ADMIN', 'PROJECT_MANAGER', 'TECHNICIAN', 'CREW');

-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN     "role" "TeamMemberRole" NOT NULL DEFAULT 'CREW';
