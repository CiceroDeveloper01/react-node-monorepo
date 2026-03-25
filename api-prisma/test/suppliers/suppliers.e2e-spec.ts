import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { PaymentTermServicePort } from '../../src/modules/payment-terms/application/ports/payment-term-service.port';
import type { SupplierRepositoryPort } from '../../src/modules/suppliers/application/ports/supplier-repository.port';
import { SuppliersModule } from '../../src/modules/suppliers/suppliers.module';
import { Address } from '../../src/modules/customers/domain/entities/address.entity';
import { Supplier } from '../../src/modules/suppliers/domain/entities/supplier.entity';
import { SuppliersService } from '../../src/modules/suppliers/application/service/suppliers.service';
import type { CacheServicePort } from '../../src/shared/cache/cache-service.port';
import type { ViaCepServicePort } from '../../src/shared/contracts/via-cep-service.port';
import { TOKENS } from '../../src/shared/tokens/tokens';

function supplierEntity(id: string, companyName: string) {
  const now = new Date();

  const address = Address.rehydrate({
    id: 'a1a1a1a1-0000-4000-8000-000000000000',
    zipCode: '01001000',
    street: 'Praca da Se',
    number: '100',
    complement: null,
    district: 'Se',
    city: 'Sao Paulo',
    state: 'SP',
    origin: 'SUPPLIER',
    personId: id,
    createdAt: now,
    updatedAt: now,
  });

  return Supplier.rehydrate({
    id,
    companyName,
    cnpj: '11222333000181',
    email: 'contato@fornecedor.com',
    website: 'https://fornecedor.com',
    phone: '11999998888',
    accountManager: 'Maria Gestora',
    addresses: [address],
    supplierPaymentTerms: [{ paymentTermId: '11111111-1111-4111-8111-111111111111' }],
    createdAt: now,
    updatedAt: now,
  });
}

function validSupplierPayload() {
  return {
    companyName: 'Fornecedor',
    cnpj: '11.222.333/0001-81',
    email: 'contato@fornecedor.com',
    phone: '11999998888',
    accountManager: 'Maria Gestora',
  };
}

describe('Suppliers (e2e)', () => {
  let app: INestApplication;
  let repo: jest.Mocked<SupplierRepositoryPort>;
  let viaCepService: jest.Mocked<ViaCepServicePort>;
  let paymentTermsService: jest.Mocked<PaymentTermServicePort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let service: SuppliersService;

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByCnpj: jest.fn(),
    } as any;

    viaCepService = {
      lookup: jest.fn().mockResolvedValue({
        zipCode: '01001-000',
        street: 'Praca da Se',
        district: 'Se',
        city: 'Sao Paulo',
        state: 'SP',
      }),
      searchByAddress: jest.fn(),
    };

    paymentTermsService = {
      exists: jest.fn().mockResolvedValue(true),
    };

    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    service = new SuppliersService(repo, viaCepService, paymentTermsService, cacheService);

    const moduleRef = await Test.createTestingModule({
      imports: [SuppliersModule],
    })
      .overrideProvider(TOKENS.SUPPLIERS_REPOSITORY)
      .useValue(repo)
      .overrideProvider(TOKENS.VIA_CEP_SERVICE)
      .useValue(viaCepService)
      .overrideProvider(TOKENS.PAYMENT_TERMS_SERVICE)
      .useValue(paymentTermsService)
      .overrideProvider(TOKENS.SUPPLIERS_SERVICE)
      .useValue(service)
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

  it('POST /v1/suppliers should create', async () => {
    repo.findByCnpj.mockResolvedValue(null);
    repo.create.mockResolvedValue(supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'));

    const res = await request(app.getHttpServer())
      .post('/v1/suppliers')
      .send({
        companyName: 'Fornecedor',
        cnpj: '11.222.333/0001-81',
        email: 'contato@fornecedor.com',
        phone: '11999998888',
        accountManager: 'Maria Gestora',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '100',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'SP',
          },
        ],
        supplierPaymentTerms: [{ paymentTermId: '11111111-1111-4111-8111-111111111111' }],
      })
      .expect(201);

    expect(res.body.companyName).toBe('Fornecedor');
  });

  it('GET /v1/suppliers/:id should return supplier', async () => {
    repo.findById.mockResolvedValue(supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'));

    const res = await request(app.getHttpServer())
      .get('/v1/suppliers/00000000-0000-4000-8000-000000000001')
      .expect(200);

    expect(res.body.id).toBe('00000000-0000-4000-8000-000000000001');
    expect(res.body.cnpj).toBe('11222333000181');
  });

  it('GET /v1/suppliers should return list with cnpj', async () => {
    repo.findAll.mockResolvedValue({
      data: [supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor')],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any);

    const res = await request(app.getHttpServer()).get('/v1/suppliers?page=1&limit=10').expect(200);

    expect(res.body.data[0].cnpj).toBe('11222333000181');
  });

  it('GET /v1/suppliers/:id should return 400 for invalid uuid', async () => {
    await request(app.getHttpServer()).get('/v1/suppliers/invalid-id').expect(400);
  });

  it('PUT /v1/suppliers/:id should update supplier', async () => {
    repo.findById.mockResolvedValue(supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'));
    repo.findByCnpj.mockResolvedValue(
      supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'),
    );
    repo.update.mockResolvedValue(
      supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor Atualizado'),
    );

    const res = await request(app.getHttpServer())
      .put('/v1/suppliers/00000000-0000-4000-8000-000000000001')
      .send({
        companyName: 'Fornecedor Atualizado',
        cnpj: '11.222.333/0001-81',
        addresses: [
          {
            zipCode: '01001000',
            street: 'Praca da Se',
            number: '200',
            district: 'Se',
            city: 'Sao Paulo',
            state: 'SP',
          },
        ],
      })
      .expect(200);

    expect(res.body.companyName).toBe('Fornecedor Atualizado');
  });

  it('PUT /v1/suppliers/:id should return 400 on cnpj conflict', async () => {
    repo.findById.mockResolvedValue(supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'));
    repo.findByCnpj.mockResolvedValue(
      supplierEntity('00000000-0000-4000-8000-000000000002', 'Outro Fornecedor'),
    );

    await request(app.getHttpServer())
      .put('/v1/suppliers/00000000-0000-4000-8000-000000000001')
      .send({ cnpj: '11.222.333/0001-81' })
      .expect(400);
  });

  it('POST /v1/suppliers should return 400 when cnpj is invalid', async () => {
    repo.findByCnpj.mockResolvedValue(null);

    await request(app.getHttpServer())
      .post('/v1/suppliers')
      .send({
        ...validSupplierPayload(),
        cnpj: '11.222.333/0001-82',
      })
      .expect(400);

    expect(repo.create).not.toHaveBeenCalled();
  });

  it.each(['companyName', 'cnpj', 'email', 'phone', 'accountManager'])(
    'POST /v1/suppliers should return 400 when %s is missing',
    async (field) => {
      const payload = validSupplierPayload();
      delete payload[field as keyof ReturnType<typeof validSupplierPayload>];

      await request(app.getHttpServer()).post('/v1/suppliers').send(payload).expect(400);

      expect(repo.create).not.toHaveBeenCalled();
    },
  );

  it('POST /v1/suppliers should return 400 when cnpj already exists', async () => {
    repo.findByCnpj.mockResolvedValue(
      supplierEntity('00000000-0000-4000-8000-000000000009', 'Fornecedor'),
    );

    await request(app.getHttpServer())
      .post('/v1/suppliers')
      .send({
        ...validSupplierPayload(),
      })
      .expect(400);

    expect(repo.create).not.toHaveBeenCalled();
  });

  it('DELETE /v1/suppliers/:id should delete supplier', async () => {
    repo.findById.mockResolvedValue(supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'));
    repo.delete.mockResolvedValue(supplierEntity('00000000-0000-4000-8000-000000000001', 'Fornecedor'));

    const res = await request(app.getHttpServer())
      .delete('/v1/suppliers/00000000-0000-4000-8000-000000000001')
      .expect(200);

    expect(res.body.id).toBe('00000000-0000-4000-8000-000000000001');
  });
});
