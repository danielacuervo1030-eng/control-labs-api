-- CreateTable
CREATE TABLE "Loan" (
    "id" SERIAL NOT NULL,
    "roomId" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "guardaId" TEXT NOT NULL,
    "numeroPc" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE_APROBACION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acceptedAt" TIMESTAMP(3),

    CONSTRAINT "Loan_pkey" PRIMARY KEY ("id")
);
