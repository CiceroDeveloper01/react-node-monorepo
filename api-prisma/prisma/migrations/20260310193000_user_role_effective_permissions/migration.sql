-- CreateTable
CREATE TABLE "Security"."UserRolePermission" (
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRolePermission_pkey" PRIMARY KEY ("userId","roleId","permissionId")
);

-- CreateIndex
CREATE INDEX "UserRolePermission_permissionId_idx" ON "Security"."UserRolePermission"("permissionId");

-- AddForeignKey
ALTER TABLE "Security"."UserRolePermission"
ADD CONSTRAINT "UserRolePermission_userId_roleId_fkey"
FOREIGN KEY ("userId", "roleId") REFERENCES "Security"."UserRole"("userId", "roleId")
ON DELETE CASCADE
ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Security"."UserRolePermission"
ADD CONSTRAINT "UserRolePermission_permissionId_fkey"
FOREIGN KEY ("permissionId") REFERENCES "Security"."Permission"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
