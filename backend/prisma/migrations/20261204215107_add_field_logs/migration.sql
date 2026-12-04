-- CreateEnum
CREATE TYPE "LogType" AS ENUM ('PLANTING', 'IRRIGATION', 'INPUT', 'HARVEST');

-- CreateTable
CREATE TABLE "FieldLog" (
    "id" TEXT NOT NULL,
    "type" "LogType" NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION,
    "unit" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cropCycleId" TEXT NOT NULL,

    CONSTRAINT "FieldLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "FieldLog" ADD CONSTRAINT "FieldLog_cropCycleId_fkey" FOREIGN KEY ("cropCycleId") REFERENCES "CropCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
