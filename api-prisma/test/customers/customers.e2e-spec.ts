import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CustomersModule } from '../../src/modules/customers/customers.module';
import { CustomerRepositoryPort } from '../../src/modules/customers/application/ports/customer-repository.port';
import { Address } from '../../src/modules/customers/domain/entities/address.entity';
import { Customer } from '../../src/modules/customers/domain/entities/customer.entity';
import { CustomersService } from '../../src/modules/customers/application/service/customers.service';
import { GlobalExceptionFilter } from '../../src/shared/errors/global-exception.filter';
import { RequestLoggingInterceptor } from '../../src/shared/interceptors/request-logging.interceptor';
import { AppLogger } from '../../src/shared/logging/logger.service';
import type { CacheServicePort } from '../../src/shared/cache/cache-service.port';
import { ViaCepServicePort } from '../../src/shared/contracts/via-cep-service.port';
import { TOKENS } from '../../src/shared/tokens/tokens';

function customerEntity(id: string, name: string) {
  const now = new Date();

  const address = Address.rehydrate({
    id: 'a1a1a1a1-0000-4000-8000-000000000000',
    zipCode: '01001000',
    street: 'Praca da Se',
    number: '100',
    complement: null,
    district: 'Se',
    city: 'Sao Paulo',
    state: 'Sao Paulo',
    origin: 'CUSTOMER',
    personId: id,
    createdAt: now,
    updatedAt: now,
  });

  return Customer.rehydrate({
    id,
    name,
    cpf: '52998224725',
    email: 'joao@email.com',
    phone: '11999998888',
    birthDate: new Date('1990-01-01'),
    addresses: [address],
    createdAt: now,
    updatedAt: now,
  });
}

function validCustomerPayload() {
  return {
    name: 'Joao',
    email: 'joao@email.com',
    cpf: '529.982.247-25',
    phone: '11999998888',
    birthDate: '1990-01-01',
    addresses: [
      {
        zipCode: '01001000',
        street: 'Praca da Se',
        number: '100',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'Sao Paulo',
      },
    ],
  };
}

describe('Customers (e2e)', () => {
  let app: INestApplication;
  let repo: jest.Mocked<CustomerRepositoryPort>;
  let viaCepService: jest.Mocked<ViaCepServicePort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let service: CustomersService;
  let logger: jest.Mocked<AppLogger>;

  const trackingHeaders = {
    'x-request-id': 'req-123',
    'x-correlation-id': 'corr-456',
    'x-trace-id': 'trace-789',
  };

  const httpApp = () => app.getHttpAdapter().getInstance();

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
      findByCpf: jest.fn(),
    } as any;

    viaCepService = {
      lookup: jest.fn().mockResolvedValue({
        zipCode: '01001-000',
        street: 'Praca da Se',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'Sao Paulo',
      }),
      searchByAddress: jest.fn(),
    };

    logger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as any;

    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    service = new CustomersService(repo, viaCepService, cacheService);

    const moduleRef = await Test.createTestingModule({
      imports: [CustomersModule],
    })
      .overrideProvider(TOKENS.CUSTOMERS_REPOSITORY)
      .useValue(repo)
      .overrideProvider(TOKENS.VIA_CEP_SERVICE)
      .useValue(viaCepService)
      .overrideProvider(TOKENS.CUSTOMERS_SERVICE)
      .useValue(service)
      .overrideProvider(AppLogger)
      .useValue(logger)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalFilters(new GlobalExceptionFilter(app.get(AppLogger)));
    app.useGlobalInterceptors(new RequestLoggingInterceptor(app.get(AppLogger)));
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

  it('POST /v1/customers should create with tracking headers', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByCpf.mockResolvedValue(null);
    repo.create.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));

    const res = await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send({
        name: 'Joao',
        email: 'joao@email.com',
        cpf: '529.982.247-25',
        phone: '11999998888',
        birthDate: '1990-01-01',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '100',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'Sao Paulo',
          },
        ],
      })
      .expect(201);

    expect(res.body.name).toBe('Joao');
    expect(repo.create).toHaveBeenCalled();
  });

  it('GET /v1/customers should return list with tracking headers', async () => {
    repo.findAll.mockResolvedValue({
      data: [customerEntity('00000000-0000-4000-8000-000000000001', 'Joao')],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any);

    const res = await request(httpApp())
      .get('/v1/customers?page=1&limit=10')
      .set(trackingHeaders)
      .expect(200);

    expect(res.body.data[0].cpf).toBe('52998224725');
  });

  it('GET /v1/customers/:id should return customer', async () => {
    repo.findById.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));

    const res = await request(httpApp())
      .get('/v1/customers/00000000-0000-4000-8000-000000000001')
      .set(trackingHeaders)
      .expect(200);

    expect(res.body.id).toBe('00000000-0000-4000-8000-000000000001');
    expect(res.body.cpf).toBe('52998224725');
  });

  it('PUT /v1/customers/:id should update customer', async () => {
    repo.findById.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));
    repo.findByEmail.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));
    repo.findByCpf.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));
    repo.update.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Maria'));

    const res = await request(httpApp())
      .put('/v1/customers/00000000-0000-4000-8000-000000000001')
      .set(trackingHeaders)
      .send({
        name: 'Maria',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '200',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'Sao Paulo',
          },
        ],
      })
      .expect(200);

    expect(res.body.name).toBe('Maria');
  });

  it('DELETE /v1/customers/:id should delete customer', async () => {
    repo.findById.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));
    repo.delete.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));

    const res = await request(httpApp())
      .delete('/v1/customers/00000000-0000-4000-8000-000000000001')
      .set(trackingHeaders)
      .expect(200);

    expect(res.body.id).toBe('00000000-0000-4000-8000-000000000001');
  });

  it('GET /v1/customers/:id should preserve HttpException response for not found', async () => {
    repo.findById.mockResolvedValue(null);

    const res = await request(httpApp())
      .get('/v1/customers/00000000-0000-4000-8000-000000000099')
      .set(trackingHeaders)
      .expect(404);

    expect(res.body.statusCode).toBe(404);
    expect(res.body.message).toBe('Customer not found');
  });

  it('GET /v1/customers/:id should preserve HttpException response for invalid uuid', async () => {
    const res = await request(httpApp())
      .get('/v1/customers/not-a-uuid')
      .set(trackingHeaders)
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(Array.isArray(res.body.message)).toBe(true);
  });

  it('POST /v1/customers should preserve validation error response', async () => {
    const res = await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send({
        name: 'Joao',
        cpf: '529.982.247-25',
        phone: 'invalid-phone',
        birthDate: '1990-01-01',
        addresses: [],
      })
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(Array.isArray(res.body.message)).toBe(true);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it.each([
    ['name'],
    ['email'],
    ['cpf'],
    ['phone'],
    ['birthDate'],
  ])('POST /v1/customers should return 400 when %s is missing', async (field) => {
    const payload = validCustomerPayload();
    delete payload[field as keyof ReturnType<typeof validCustomerPayload>];

    const res = await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send(payload)
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it.each([
    ['zipCode', { zipCode: '01001000' }],
    ['street', { street: 'Praca da Se' }],
    ['number', { number: '100' }],
    ['district', { district: 'Se' }],
    ['city', { city: 'Sao Paulo' }],
    ['state', { state: 'Sao Paulo' }],
  ])('POST /v1/customers should return 400 when address only has %s', async (_field, address) => {
    const payload = validCustomerPayload();
    payload.addresses = [address as any];

    const res = await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send(payload)
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('POST /v1/customers should return 400 when address zipCode format is invalid', async () => {
    const payload = validCustomerPayload();
    payload.addresses = [
      {
        zipCode: '123',
        street: 'Praca da Se',
        number: '100',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'Sao Paulo',
      },
    ];

    const res = await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send(payload)
      .expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('PUT /v1/customers/:id should return 400 on cpf conflict', async () => {
    repo.findById.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));
    repo.findByEmail.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000001', 'Joao'));
    repo.findByCpf.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000002', 'Maria'));

    await request(httpApp())
      .put('/v1/customers/00000000-0000-4000-8000-000000000001')
      .set(trackingHeaders)
      .send({ cpf: '529.982.247-25' })
      .expect(400);
  });

  it('POST /v1/customers should return 400 when cpf is invalid', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByCpf.mockResolvedValue(null);

    await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send({
        name: 'Joao',
        email: 'joao@email.com',
        cpf: '111.111.111-11',
        phone: '11999998888',
        birthDate: '1990-01-01',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '100',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'Sao Paulo',
          },
        ],
      })
      .expect(400);

    expect(repo.create).not.toHaveBeenCalled();
  });

  it('POST /v1/customers should return 400 when cpf already exists', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByCpf.mockResolvedValue(customerEntity('00000000-0000-4000-8000-000000000009', 'Joao'));

    await request(httpApp())
      .post('/v1/customers')
      .set(trackingHeaders)
      .send({
        name: 'Joao',
        email: 'joao@email.com',
        cpf: '529.982.247-25',
        phone: '11999998888',
        birthDate: '1990-01-01',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '100',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'Sao Paulo',
          },
        ],
      })
      .expect(400);

    expect(repo.create).not.toHaveBeenCalled();
  });

  it('GET /v1/customers/:id should return 500 for unexpected internal error', async () => {
    repo.findById.mockRejectedValue(new Error('database is down'));

    const res = await request(httpApp())
      .get('/v1/customers/00000000-0000-4000-8000-000000000001')
      .set(trackingHeaders)
      .expect(500);

    expect(res.body).toEqual({
      statusCode: 500,
      message: 'Internal server error',
    });
  });
});
