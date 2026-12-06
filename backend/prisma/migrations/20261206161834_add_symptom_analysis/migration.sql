-- AlterEnum
ALTER TYPE "LogType" ADD VALUE 'SYMPTOM';

-- CreateTable
CREATE TABLE "SymptomAnalysis" (
    "id" TEXT NOT NULL,
    "cropName" TEXT NOT NULL,
    "symptoms" TEXT NOT NULL,
    "growthStage" TEXT,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "cropCycleId" TEXT NOT NULL,
    "fieldLogId" TEXT NOT NULL,

    CONSTRAINT "SymptomAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SymptomAnalysis_fieldLogId_key" ON "SymptomAnalysis"("fieldLogId");

-- CreateIndex
CREATE INDEX "SymptomAnalysis_userId_idx" ON "SymptomAnalysis"("userId");

-- CreateIndex
CREATE INDEX "SymptomAnalysis_cropCycleId_idx" ON "SymptomAnalysis"("cropCycleId");

-- CreateIndex
CREATE INDEX "SymptomAnalysis_createdAt_idx" ON "SymptomAnalysis"("createdAt");

-- AddForeignKey
ALTER TABLE "SymptomAnalysis" ADD CONSTRAINT "SymptomAnalysis_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SymptomAnalysis" ADD CONSTRAINT "SymptomAnalysis_cropCycleId_fkey" FOREIGN KEY ("cropCycleId") REFERENCES "CropCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SymptomAnalysis" ADD CONSTRAINT "SymptomAnalysis_fieldLogId_fkey" FOREIGN KEY ("fieldLogId") REFERENCES "FieldLog"("id") ON DELETE CASCADE ON UPDATE CASCADE;
