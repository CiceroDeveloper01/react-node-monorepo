import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SupplierProduct } from '../../../domain/entities/supplier-product.entity';
import type { ProductReadRepositoryPort } from '../../ports/product-read-repository.port';
import type { SupplierProductRepositoryPort } from '../../ports/supplier-product-repository.port';
import type { SupplierReadRepositoryPort } from '../../ports/supplier-read-repository.port';
import { SupplierProductsService } from '../supplier-products.service';

function makeEntity(overrides?: Partial<{ supplierId: string; productId: string; isPreferred: boolean }>) {
  const now = new Date();
  return SupplierProduct.rehydrate({
    supplierId: overrides?.supplierId ?? '00000000-0000-4000-8000-000000000001',
    productId: overrides?.productId ?? '00000000-0000-4000-8000-000000000010',
    cost: 10,
    leadTimeDays: 2,
    minOrderQty: 1,
    supplierSku: 'SUP-1',
    isPreferred: overrides?.isPreferred ?? false,
    productName: 'Produto XPTO',
    createdAt: now,
    updatedAt: now,
  });
}

describe('SupplierProductsService', () => {
  let repo: jest.Mocked<SupplierProductRepositoryPort>;
  let supplierReadRepo: jest.Mocked<SupplierReadRepositoryPort>;
  let productReadRepo: jest.Mocked<ProductReadRepositoryPort>;
  let service: SupplierProductsService;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findByIds: jest.fn(),
      findCatalogBySupplierId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findPreferredByProductId: jest.fn(),
    };

    supplierReadRepo = { exists: jest.fn() };
    productReadRepo = { exists: jest.fn() };

    service = new SupplierProductsService(repo, supplierReadRepo, productReadRepo);
  });

  it('should create valid link', async () => {
    supplierReadRepo.exists.mockResolvedValue(true);
    productReadRepo.exists.mockResolvedValue(true);
    repo.findByIds.mockResolvedValue(null);
    repo.findPreferredByProductId.mockResolvedValue(null);
    repo.create.mockResolvedValue(makeEntity());

    const out = await service.create('00000000-0000-4000-8000-000000000001', {
      productId: '00000000-0000-4000-8000-000000000010',
      cost: 10,
      leadTimeDays: 2,
      minOrderQty: 1,
      supplierSku: 'SUP-1',
      isPreferred: false,
    });

    expect(out.productId).toBe('00000000-0000-4000-8000-000000000010');
  });

  it('should fail when supplier does not exist', async () => {
    supplierReadRepo.exists.mockResolvedValue(false);
    productReadRepo.exists.mockResolvedValue(true);

    await expect(
      service.create('00000000-0000-4000-8000-000000000001', {
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 10,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should fail when product does not exist', async () => {
    supplierReadRepo.exists.mockResolvedValue(true);
    productReadRepo.exists.mockResolvedValue(false);

    await expect(
      service.create('00000000-0000-4000-8000-000000000001', {
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 10,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should fail on duplicate link', async () => {
    supplierReadRepo.exists.mockResolvedValue(true);
    productReadRepo.exists.mockResolvedValue(true);
    repo.findByIds.mockResolvedValue(makeEntity());

    await expect(
      service.create('00000000-0000-4000-8000-000000000001', {
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 10,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should fail when another preferred already exists', async () => {
    supplierReadRepo.exists.mockResolvedValue(true);
    productReadRepo.exists.mockResolvedValue(true);
    repo.findByIds.mockResolvedValue(null);
    repo.findPreferredByProductId.mockResolvedValue(
      makeEntity({ supplierId: '00000000-0000-4000-8000-000000000999', isPreferred: true }),
    );

    await expect(
      service.create('00000000-0000-4000-8000-000000000001', {
        productId: '00000000-0000-4000-8000-000000000010',
        cost: 10,
        isPreferred: true,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should update cost', async () => {
    repo.findByIds.mockResolvedValue(makeEntity());
    repo.findPreferredByProductId.mockResolvedValue(null);
    repo.update.mockResolvedValue(makeEntity());

    const out = await service.update(
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000010',
      { cost: 20 },
    );

    expect(repo.update).toHaveBeenCalled();
    expect(out.cost).toBe(10);
  });

  it('should mark preferred', async () => {
    const existing = makeEntity({ isPreferred: false });
    repo.findByIds.mockResolvedValue(existing);
    repo.findPreferredByProductId.mockResolvedValue(null);
    repo.update.mockResolvedValue(makeEntity({ isPreferred: true }));

    const out = await service.markPreferred(
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000010',
    );

    expect(out.isPreferred).toBe(true);
  });

  it('should list catalog', async () => {
    supplierReadRepo.exists.mockResolvedValue(true);
    repo.findCatalogBySupplierId.mockResolvedValue([makeEntity()]);

    const out = await service.findCatalog('00000000-0000-4000-8000-000000000001');

    expect(out).toHaveLength(1);
    expect(out[0].productName).toBe('Produto XPTO');
  });

  it('should delete link', async () => {
    repo.findByIds.mockResolvedValue(makeEntity());
    repo.delete.mockResolvedValue(makeEntity());

    const out = await service.remove(
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000010',
    );

    expect(out.productId).toBe('00000000-0000-4000-8000-000000000010');
  });

  it('should throw not found on update when link does not exist', async () => {
    repo.findByIds.mockResolvedValue(null);

    await expect(
      service.update(
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000010',
        { cost: 20 },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
