import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type {
  UserRecord,
  UsersRepositoryPort,
} from '../../ports/users-repository.port';
import { UsersService } from '../users.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

function makeUserRecord(
  overrides?: Partial<UserRecord>,
): UserRecord {
  const now = new Date();
  return {
    id: overrides?.id ?? '00000000-0000-4000-8000-000000000001',
    name: overrides?.name ?? 'User Name',
    email: overrides?.email ?? 'user@email.com',
    passwordHash: overrides?.passwordHash ?? 'hashed-password',
    status: overrides?.status ?? 'ACTIVE',
    roles: overrides?.roles ?? [
      {
        roleId: 'role-1',
        roleName: 'CUSTOMER',
        permissionNames: ['customers:read'],
      },
    ],
    createdAt: overrides?.createdAt ?? now,
    updatedAt: overrides?.updatedAt ?? now,
  };
}

describe('UsersService', () => {
  let repo: jest.Mocked<UsersRepositoryPort>;
  let service: UsersService;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      storeRefreshToken: jest.fn(),
      findRefreshTokenById: jest.fn(),
      revokeRefreshToken: jest.fn(),
    };

    service = new UsersService(repo);
    jest.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create admin without requiring permissions', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockResolvedValue(
      makeUserRecord({
        roles: [{ roleId: 'role-admin', roleName: 'ADMIN', permissionNames: [] }],
      }),
    );
    const out = await service.create({
      name: '  Admin User  ',
      email: 'ADMIN@EMAIL.COM',
      password: '123456',
      roles: [{ role: 'admin' }],
    });

    expect(repo.create).toHaveBeenCalledWith({
      name: 'Admin User',
      email: 'admin@email.com',
      passwordHash: 'hashed-password',
      roles: [{ roleName: 'ADMIN', permissionNames: [] }],
    });
    expect(out.roles).toEqual([{ role: 'admin', permissions: [] }]);
    expect(out.permissions).toEqual([]);
  });

  it('should create user with common role permissions mapped to effective permissions', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockResolvedValue(
      makeUserRecord({
        name: 'Customer User',
        roles: [
          {
            roleId: 'role-customer',
            roleName: 'CUSTOMER',
            permissionNames: ['customers:create', 'customers:read'],
          },
        ],
      }),
    );
    const out = await service.create({
      name: 'Customer User',
      email: 'customer@email.com',
      password: '123456',
      roles: [{ role: 'customer', permissions: ['create', 'read'] }],
    });

    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        roles: [
          {
            roleName: 'CUSTOMER',
            permissionNames: ['customers:create', 'customers:read'],
          },
        ],
      }),
    );
    expect(out.name).toBe('Customer User');
    expect(out.roles).toEqual([{ role: 'customer', permissions: ['create', 'read'] }]);
    expect(out.permissions).toEqual(['customers:create', 'customers:read']);
  });

  it('should update user name', async () => {
    const existing = makeUserRecord();
    repo.findById.mockResolvedValue(existing);
    repo.update.mockResolvedValue(makeUserRecord({ name: 'Updated Name' }));

    const out = await service.update(existing.id, { name: '  Updated Name  ' });

    expect(repo.update).toHaveBeenCalledWith(existing.id, { name: 'Updated Name' });
    expect(out.name).toBe('Updated Name');
  });

  it('should update user roles including supplier_products role', async () => {
    const existing = makeUserRecord();
    repo.findById.mockResolvedValue(existing);
    repo.update.mockResolvedValue(
      makeUserRecord({
        roles: [
          {
            roleId: 'role-supplier-products',
            roleName: 'supplier_products',
            permissionNames: ['supplier_products:read', 'supplier_products:update'],
          },
        ],
      }),
    );

    const out = await service.update(existing.id, {
      roles: [{ role: 'supplier_products', permissions: ['read', 'update'] }],
    });

    expect(repo.update).toHaveBeenCalledWith(
      existing.id,
      expect.objectContaining({
        roles: [
          {
            roleName: 'supplier_products',
            permissionNames: ['supplier_products:read', 'supplier_products:update'],
          },
        ],
      }),
    );
    expect(out.roles).toEqual([{ role: 'supplier_products', permissions: ['read', 'update'] }]);
    expect(out.permissions).toEqual(['supplier_products:read', 'supplier_products:update']);
  });

  it('should throw when updating a missing user', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(service.update('missing-id', { name: 'Any' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('should throw when creating a duplicated email', async () => {
    repo.findByEmail.mockResolvedValue(makeUserRecord());

    await expect(
      service.create({
        name: 'Duplicated User',
        email: 'user@email.com',
        password: '123456',
        roles: [{ role: 'customer', permissions: ['read'] }],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
