import { PrismaService } from '../../../../prisma/prisma-service';
import { PrismaUsersRepository } from './prisma-users.repository';

async function ensureRoleCatalog(
  prisma: PrismaService,
  roleName: string,
  permissionNames: string[],
) {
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
    const permission = await prisma.permission.upsert({
      where: { name: permissionName },
      create: {
        name: permissionName,
        description: permissionName,
      },
      update: {
        description: permissionName,
      },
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

function makeEmail(label: string) {
  return `users-repo-spec-${label}-${Date.now()}-${Math.random().toString(16).slice(2)}@test.local`;
}

describe('PrismaUsersRepository', () => {
  let prisma: PrismaService;
  let repo: PrismaUsersRepository;

  beforeAll(async () => {
    prisma = new PrismaService();
    await prisma.$connect();
    repo = new PrismaUsersRepository(prisma);

    await ensureRoleCatalog(prisma, 'ADMIN', ['users:create', 'users:read', 'users:update']);
    await ensureRoleCatalog(prisma, 'CUSTOMER', ['customers:read']);
    await ensureRoleCatalog(prisma, 'supplier_products', [
      'supplier_products:read',
      'supplier_products:update',
      'supplier_products:delete',
    ]);
  });

  afterEach(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: 'users-repo-spec-',
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should persist effective permissions per user without mutating global role permissions', async () => {
    const before = await prisma.role.findUniqueOrThrow({
      where: { name: 'CUSTOMER' },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    const createdA = await repo.create({
      name: 'Customer A',
      email: makeEmail('customer-a'),
      passwordHash: 'hash-a',
      roles: [
        {
          roleName: 'CUSTOMER',
          permissionNames: ['customers:read'],
        },
      ],
    });

    const createdB = await repo.create({
      name: 'Customer B',
      email: makeEmail('customer-b'),
      passwordHash: 'hash-b',
      roles: [
        {
          roleName: 'CUSTOMER',
          permissionNames: ['customers:create', 'customers:read'],
        },
      ],
    });

    const after = await prisma.role.findUniqueOrThrow({
      where: { name: 'CUSTOMER' },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    expect(createdA.roles[0].permissionNames).toEqual(['customers:read']);
    expect(createdB.roles[0].permissionNames.sort()).toEqual(
      ['customers:create', 'customers:read'].sort(),
    );
    expect(after.permissions.map((item) => item.permission.name).sort()).toEqual(
      before.permissions.map((item) => item.permission.name).sort(),
    );

    const persistedRows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(*)::int AS count
      FROM "Security"."UserRolePermission"
      WHERE "userId" IN (${createdA.id}, ${createdB.id})
    `;

    expect(persistedRows[0].count).toBe(3);
  });

  it('should update user roles and return supplier_products effective permissions', async () => {
    const created = await repo.create({
      name: 'Supplier Products User',
      email: makeEmail('supplier-products'),
      passwordHash: 'hash-sp',
      roles: [
        {
          roleName: 'CUSTOMER',
          permissionNames: ['customers:read'],
        },
      ],
    });

    const updated = await repo.update(created.id, {
      roles: [
        {
          roleName: 'supplier_products',
          permissionNames: ['supplier_products:read', 'supplier_products:update'],
        },
      ],
    });

    expect(updated.roles).toHaveLength(1);
    expect(updated.roles[0].roleId).toEqual(expect.any(String));
    expect(updated.roles[0].roleName).toBe('supplier_products');
    expect(updated.roles[0].permissionNames.sort()).toEqual(
      ['supplier_products:read', 'supplier_products:update'].sort(),
    );
  });

  it('should keep Security and Business schemas available for persistence', async () => {
    const tables = await prisma.$queryRaw<Array<{ table_schema: string; table_name: string }>>`
      SELECT table_schema, table_name
      FROM information_schema.tables
      WHERE (table_schema = 'Security' AND table_name IN ('User', 'UserRolePermission'))
         OR (table_schema = 'Business' AND table_name = 'Customer')
      ORDER BY table_schema, table_name
    `;

    expect(tables).toEqual([
      { table_schema: 'Business', table_name: 'Customer' },
      { table_schema: 'Security', table_name: 'User' },
      { table_schema: 'Security', table_name: 'UserRolePermission' },
    ]);
  });
});
