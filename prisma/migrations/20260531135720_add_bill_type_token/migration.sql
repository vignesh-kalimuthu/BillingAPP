-- CreateEnum
CREATE TYPE "BillType" AS ENUM ('PARCEL', 'DINING');

-- AlterTable
ALTER TABLE "Bill" ADD COLUMN     "billType" "BillType" NOT NULL DEFAULT 'DINING',
ADD COLUMN     "tokenNumber" INTEGER;
