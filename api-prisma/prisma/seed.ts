import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run the seed');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

const installments = [
  { condition: '1+5' },
  { condition: '1+4' },
  { condition: '1+3' },
];

const rolePermissions: Record<string, string[]> = {
  ADMIN: [
    'dashboard:read',
    'address_lookup:read',
    'users:create',
    'users:read',
    'users:update',
    'users:delete',
    'customers:create',
    'customers:read',
    'customers:update',
    'customers:delete',
    'categories:create',
    'categories:read',
    'categories:update',
    'categories:delete',
    'products:create',
    'products:read',
    'products:update',
    'products:delete',
    'suppliers:create',
    'suppliers:read',
    'suppliers:update',
    'suppliers:delete',
    'supplier_products:create',
    'supplier_products:read',
    'supplier_products:update',
    'supplier_products:delete',
  ],
  SUPPLIER: [
    'dashboard:read',
    'address_lookup:read',
    'products:read',
    'suppliers:read',
    'supplier_products:create',
    'supplier_products:read',
    'supplier_products:update',
  ],
  CUSTOMER: [
    'dashboard:read',
    'address_lookup:read',
    'customers:read',
    'products:read',
    'categories:read',
  ],
  supplier_products: [
    'supplier_products:create',
    'supplier_products:read',
    'supplier_products:update',
    'supplier_products:delete',
  ],
};

async function main() {
  const names = ['Cheque', 'Boleto', 'Cartão de Crédito'];

  for (const name of names) {
    await prisma.paymentTerm.upsert({
      where: { name },
      create: {
        name,
        installments,
        active: true,
      },
      update: {
        installments,
        active: true,
      },
    });
  }

  const permissions = [...new Set(Object.values(rolePermissions).flat())];
  for (const permissionName of permissions) {
    await prisma.permission.upsert({
      where: { name: permissionName },
      create: {
        name: permissionName,
        description: permissionName,
      },
      update: {
        description: permissionName,
      },
    });
  }

  for (const [roleName, permissionNames] of Object.entries(rolePermissions)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      create: {
        name: roleName,
        description: roleName,
      },
      update: {
        description: roleName,
      },
    });

    for (const permissionName of permissionNames) {
      const permission = await prisma.permission.findUniqueOrThrow({
        where: { name: permissionName },
      });

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
        update: {},
      });
    }
  }

  const adminPasswordHash = await bcrypt.hash('admin', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@admin.com' },
    create: {
      name: 'Administrator',
      email: 'admin@admin.com',
      passwordHash: adminPasswordHash,
    },
    update: {
      name: 'Administrator',
      passwordHash: adminPasswordHash,
      status: 'ACTIVE',
    },
  });

  const adminRole = await prisma.role.findUniqueOrThrow({
    where: { name: 'ADMIN' },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
    update: {},
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
