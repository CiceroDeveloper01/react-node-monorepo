import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UsersModule } from '../../src/modules/users/users.module';
import type { UsersServicePort } from '../../src/modules/users/application/ports/users-service.port';
import { JwtAuthGuard } from '../../src/shared/auth/guards/jwt-auth.guard';
import { TOKENS } from '../../src/shared/tokens/tokens';

function makeUserOutput(overrides?: Partial<{ id: string; name: string; email: string }>) {
  const now = new Date('2026-03-10T12:00:00.000Z');
  return {
    id: overrides?.id ?? '00000000-0000-4000-8000-000000000001',
    name: overrides?.name ?? 'User Name',
    email: overrides?.email ?? 'user@email.com',
    status: 'ACTIVE',
    roles: [{ role: 'customer', permissions: ['read'] }],
    permissions: ['customers:read'],
    createdAt: now,
    updatedAt: now,
  };
}

describe('Users (e2e)', () => {
  let app: INestApplication;
  let service: jest.Mocked<UsersServicePort>;

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      findByEmail: jest.fn(),
      getAuthenticatedUserById: jest.fn(),
      storeRefreshToken: jest.fn(),
      findRefreshTokenById: jest.fn(),
      revokeRefreshToken: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [UsersModule],
    })
      .overrideProvider(TOKENS.USERS_SERVICE)
      .useValue(service)
      .overrideProvider(TOKENS.USERS_REPOSITORY)
      .useValue({})
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('POST /v1/users should accept admin without permissions', async () => {
    service.create.mockResolvedValue(
      makeUserOutput({
        name: 'Admin User',
        email: 'admin@email.com',
      }),
    );

    await request(app.getHttpServer())
      .post('/v1/users')
      .send({
        name: 'Admin User',
        email: 'admin@email.com',
        password: '123456',
        roles: [{ role: 'admin' }],
      })
      .expect(201);

    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({
        roles: [{ role: 'admin' }],
      }),
    );
  });

  it('POST /v1/users should normalize common role permissions and include read automatically', async () => {
    service.create.mockResolvedValue(makeUserOutput());

    await request(app.getHttpServer())
      .post('/v1/users')
      .send({
        name: 'Customer User',
        email: 'customer@email.com',
        password: '123456',
        roles: [{ role: 'customer', permissions: ['update', 'delete'] }],
      })
      .expect(201);

    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({
        roles: [
          expect.objectContaining({
            role: 'customer',
            permissions: expect.arrayContaining(['update', 'delete', 'read']),
          }),
        ],
      }),
    );
    expect(service.create.mock.calls[0][0].roles[0].permissions).toHaveLength(3);
  });

  it('POST /v1/users should validate invalid role structures', async () => {
    await request(app.getHttpServer())
      .post('/v1/users')
      .send({
        name: 'Invalid User',
        email: 'invalid@email.com',
        password: '123456',
        roles: [{ role: 'customer' }],
      })
      .expect(400);

    expect(service.create).not.toHaveBeenCalled();
  });

  it('POST /v1/users should reject duplicate roles in payload', async () => {
    await request(app.getHttpServer())
      .post('/v1/users')
      .send({
        name: 'Duplicated Roles User',
        email: 'duplicated@email.com',
        password: '123456',
        roles: [
          { role: 'customer', permissions: ['read'] },
          { role: 'customer', permissions: ['update'] },
        ],
      })
      .expect(400);

    expect(service.create).not.toHaveBeenCalled();
  });

  it('GET /v1/users should return user name in the list response', async () => {
    service.findAll.mockResolvedValue({
      data: [makeUserOutput({ name: 'Listed User' })],
      meta: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    });

    const res = await request(app.getHttpServer()).get('/v1/users').expect(200);

    expect(res.body.data[0].name).toBe('Listed User');
  });

  it('GET /v1/users/:id should return user name in the detail response', async () => {
    service.findOne.mockResolvedValue(makeUserOutput({ name: 'Detailed User' }));

    const res = await request(app.getHttpServer())
      .get('/v1/users/00000000-0000-4000-8000-000000000001')
      .expect(200);

    expect(res.body.name).toBe('Detailed User');
  });

  it('POST /v1/users should keep supplier_products role working correctly', async () => {
    service.create.mockResolvedValue(
      makeUserOutput({
        name: 'Supplier Products User',
        email: 'supplier-products@email.com',
      }),
    );

    await request(app.getHttpServer())
      .post('/v1/users')
      .send({
        name: 'Supplier Products User',
        email: 'supplier-products@email.com',
        password: '123456',
        roles: [{ role: 'supplier_products', permissions: ['update'] }],
      })
      .expect(201);

    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({
        roles: [
          expect.objectContaining({
            role: 'supplier_products',
            permissions: expect.arrayContaining(['update', 'read']),
          }),
        ],
      }),
    );
  });
});
