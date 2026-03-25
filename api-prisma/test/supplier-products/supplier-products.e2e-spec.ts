import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { SupplierProduct } from '../../src/modules/supplier-products/domain/entities/supplier-product.entity';
import { SupplierProductsModule } from '../../src/modules/supplier-products/supplier-products.module';
import type { ProductReadRepositoryPort } from '../../src/modules/supplier-products/application/ports/product-read-repository.port';
import type { SupplierProductRepositoryPort } from '../../src/modules/supplier-products/application/ports/supplier-product-repository.port';
import type { SupplierReadRepositoryPort } from '../../src/modules/supplier-products/application/ports/supplier-read-repository.port';
import { TOKENS } from '../../src/shared/tokens/tokens';

function entity(supplierId: string, productId: string, isPreferred = false) {
  const now = new Date();
  return SupplierProduct.rehydrate({
    supplierId,
    productId,
    cost: 10,
    leadTimeDays: 2,
    minOrderQty: 1,
    supplierSku: 'SUP-1',
    isPreferred,
    productName: 'Produto XPTO',
    createdAt: now,
    updatedAt: now,
  });
}

describe('SupplierProducts (e2e)', () => {
  let app: INestApplication;
  let repo: jest.Mocked<SupplierProductRepositoryPort>;
  let supplierReadRepo: jest.Mocked<SupplierReadRepositoryPort>;
  let productReadRepo: jest.Mocked<ProductReadRepositoryPort>;

  const supplierId = '00000000-0000-4000-8000-000000000001';
  const productId = '00000000-0000-4000-8000-000000000010';

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      findByIds: jest.fn(),
      findCatalogBySupplierId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findPreferredByProductId: jest.fn(),
    };

    supplierReadRepo = { exists: jest.fn().mockResolvedValue(true) };
    productReadRepo = { exists: jest.fn().mockResolvedValue(true) };

    const moduleRef = await Test.createTestingModule({
      imports: [SupplierProductsModule],
    })
      .overrideProvider(TOKENS.SUPPLIER_PRODUCTS_REPOSITORY)
      .useValue(repo)
      .overrideProvider(TOKENS.SUPPLIER_READ_REPOSITORY)
      .useValue(supplierReadRepo)
      .overrideProvider(TOKENS.PRODUCT_READ_REPOSITORY)
      .useValue(productReadRepo)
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
    await app.close();
  });

  it('GET /v1/suppliers/:supplierId/products', async () => {
    repo.findCatalogBySupplierId.mockResolvedValue([entity(supplierId, productId)]);

    const res = await request(app.getHttpServer())
      .get(`/v1/suppliers/${supplierId}/products`)
      .expect(200);

    expect(res.body).toHaveLength(1);
  });

  it('POST /v1/suppliers/:supplierId/products', async () => {
    repo.findByIds.mockResolvedValue(null);
    repo.findPreferredByProductId.mockResolvedValue(null);
    repo.create.mockResolvedValue(entity(supplierId, productId));

    const res = await request(app.getHttpServer())
      .post(`/v1/suppliers/${supplierId}/products`)
      .send({ productId, cost: 10, leadTimeDays: 2, minOrderQty: 1, supplierSku: 'SUP-1' })
      .expect(201);

    expect(res.body.productId).toBe(productId);
  });

  it('PUT /v1/suppliers/:supplierId/products/:productId', async () => {
    repo.findByIds.mockResolvedValue(entity(supplierId, productId));
    repo.findPreferredByProductId.mockResolvedValue(null);
    repo.update.mockResolvedValue(entity(supplierId, productId));

    const res = await request(app.getHttpServer())
      .put(`/v1/suppliers/${supplierId}/products/${productId}`)
      .send({ cost: 11.5 })
      .expect(200);

    expect(res.body.supplierId).toBe(supplierId);
  });

  it('PATCH /v1/suppliers/:supplierId/products/:productId/preferred', async () => {
    repo.findByIds.mockResolvedValue(entity(supplierId, productId));
    repo.findPreferredByProductId.mockResolvedValue(null);
    repo.update.mockResolvedValue(entity(supplierId, productId, true));

    const res = await request(app.getHttpServer())
      .patch(`/v1/suppliers/${supplierId}/products/${productId}/preferred`)
      .expect(200);

    expect(res.body.isPreferred).toBe(true);
  });

  it('DELETE /v1/suppliers/:supplierId/products/:productId', async () => {
    repo.findByIds.mockResolvedValue(entity(supplierId, productId));
    repo.delete.mockResolvedValue(entity(supplierId, productId));

    const res = await request(app.getHttpServer())
      .delete(`/v1/suppliers/${supplierId}/products/${productId}`)
      .expect(200);

    expect(res.body.productId).toBe(productId);
  });

  it('should return 400 for invalid UUIDs', async () => {
    await request(app.getHttpServer())
      .get('/v1/suppliers/not-a-uuid/products')
      .expect(400);

    await request(app.getHttpServer())
      .put(`/v1/suppliers/${supplierId}/products/not-a-uuid`)
      .send({ cost: 10 })
      .expect(400);
  });
});
