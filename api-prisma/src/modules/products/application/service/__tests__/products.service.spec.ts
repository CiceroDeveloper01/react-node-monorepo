import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { CacheServicePort } from '../../../../../shared/cache/cache-service.port';
import { PagedResponseDto } from '../../../../../shared/pagination/paged-response.dto';
import { ProductOutputMapper } from '../../mappers/product-output.mapper';
import type { CategoryReadRepositoryPort } from '../../ports/category-read-repository.port';
import type { ProductRepositoryPort, ProductWithCategory } from '../../ports/product-repository.port';
import { ProductsService } from '../products.service';

function makeEntity(overrides?: Partial<{ id: string; name: string; categoryId: string; categoryName: string }>) {
  const now = new Date();
  return {
    id: overrides?.id ?? '00000000-0000-4000-8000-000000000010',
    name: overrides?.name ?? 'Teclado Gamer',
    categoryId: overrides?.categoryId ?? '00000000-0000-4000-8000-000000000100',
    categoryName: overrides?.categoryName ?? 'Perifericos',
    createdAt: now,
    updatedAt: now,
  } as ProductWithCategory;
}

describe('ProductsService', () => {
  let repo: jest.Mocked<ProductRepositoryPort>;
  let categoryReadRepo: jest.Mocked<CategoryReadRepositoryPort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let service: ProductsService;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByName: jest.fn(),
    };

    categoryReadRepo = {
      exists: jest.fn(),
    };

    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    service = new ProductsService(repo, categoryReadRepo, cacheService, new ProductOutputMapper());
  });

  it('should create valid product', async () => {
    categoryReadRepo.exists.mockResolvedValue(true);
    repo.create.mockResolvedValue(makeEntity());

    const out = await service.create({
      name: 'Teclado Gamer',
      categoryId: '00000000-0000-4000-8000-000000000100',
    });

    expect(out.name).toBe('Teclado Gamer');
    expect(out.category.categoryId).toBe('00000000-0000-4000-8000-000000000100');
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('products:list:');
  });

  it('should throw when categoryId does not exist', async () => {
    categoryReadRepo.exists.mockResolvedValue(false);

    await expect(
      service.create({
        name: 'Teclado Gamer',
        categoryId: '00000000-0000-4000-8000-000000000100',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should throw not found on findOne', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(service.findOne('00000000-0000-4000-8000-000000000010')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('should update name', async () => {
    repo.findById.mockResolvedValue(makeEntity());
    repo.update.mockResolvedValue(makeEntity({ name: 'Mouse Gamer' }));

    const out = await service.update('00000000-0000-4000-8000-000000000010', {
      name: 'Mouse Gamer',
    });

    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('products:list:');
    expect(out.name).toBe('Mouse Gamer');
  });

  it('should update categoryId when valid', async () => {
    repo.findById.mockResolvedValue(makeEntity());
    categoryReadRepo.exists.mockResolvedValue(true);
    repo.update.mockResolvedValue(makeEntity({ categoryId: '00000000-0000-4000-8000-000000000200' }));

    const out = await service.update('00000000-0000-4000-8000-000000000010', {
      categoryId: '00000000-0000-4000-8000-000000000200',
    });

    expect(out.category.categoryId).toBe('00000000-0000-4000-8000-000000000200');
  });

  it('should throw on update when categoryId does not exist', async () => {
    repo.findById.mockResolvedValue(makeEntity());
    categoryReadRepo.exists.mockResolvedValue(false);

    await expect(
      service.update('00000000-0000-4000-8000-000000000010', {
        categoryId: '00000000-0000-4000-8000-000000000200',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should remove product', async () => {
    repo.findById.mockResolvedValue(makeEntity());
    repo.delete.mockResolvedValue(makeEntity());

    const out = await service.remove('00000000-0000-4000-8000-000000000010');
    expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
    expect(cacheService.delByPrefix).toHaveBeenCalledWith('products:list:');
    expect(out.id).toBe('00000000-0000-4000-8000-000000000010');
  });

  it('should list paged', async () => {
    cacheService.get.mockResolvedValue(null);
    repo.findAll.mockResolvedValue(
      new PagedResponseDto<ProductWithCategory>({
        data: [makeEntity()],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 } as any,
      }),
    );

    const out = await service.findAll({
      page: 1,
      limit: 10,
      categoryId: '00000000-0000-4000-8000-000000000100',
    });
    expect(cacheService.get).toHaveBeenCalledWith(
      'products:list:categoryId=00000000-0000-4000-8000-000000000100:limit=10:page=1',
    );
    expect(cacheService.set).toHaveBeenCalledWith(
      'products:list:categoryId=00000000-0000-4000-8000-000000000100:limit=10:page=1',
      out,
      expect.any(Number),
    );
    expect(out.data).toHaveLength(1);
    expect(out.data[0].category.name).toBe('Perifericos');
  });

  it('should return cached paged products when available', async () => {
    const cached = {
      data: [{ id: '1', name: 'Notebook', category: { categoryId: 'c1', name: 'Info' } }],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    } as any;
    cacheService.get.mockResolvedValue(cached);

    const out = await service.findAll({ page: 1, limit: 10, search: 'note' });

    expect(cacheService.get).toHaveBeenCalledWith(
      'products:list:limit=10:page=1:search=note',
    );
    expect(repo.findAll).not.toHaveBeenCalled();
    expect(out).toEqual(cached);
  });
});
