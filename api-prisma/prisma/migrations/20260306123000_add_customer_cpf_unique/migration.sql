-- Add customer CPF
ALTER TABLE "Customer"
ADD COLUMN "cpf" TEXT NOT NULL;

-- Ensure CPF uniqueness
CREATE UNIQUE INDEX "Customer_cpf_key" ON "Customer"("cpf");
