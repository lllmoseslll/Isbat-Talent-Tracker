-- CreateTable
CREATE TABLE "AdviceRating" (
    "id" TEXT NOT NULL,
    "adviceId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdviceRating_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdviceRating_adviceId_userId_key" ON "AdviceRating"("adviceId", "userId");

-- CreateIndex
CREATE INDEX "AdviceRating_adviceId_idx" ON "AdviceRating"("adviceId");

-- CreateIndex
CREATE INDEX "AdviceRating_userId_idx" ON "AdviceRating"("userId");

-- AddForeignKey
ALTER TABLE "AdviceRating" ADD CONSTRAINT "AdviceRating_adviceId_fkey"
    FOREIGN KEY ("adviceId") REFERENCES "CounselorAdvice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdviceRating" ADD CONSTRAINT "AdviceRating_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
