import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { CacheServicePort } from '../../../../../shared/cache/cache-service.port';
import { PagedResponseDto } from '../../../../../shared/pagination/paged-response.dto';
import { CategoriesService } from '../categories.service';
import { CategoryRepositoryPort } from '../../ports/category-repository.port';
import { Category } from '../../../domain/entities/category.entity';

function makeEntity(overrides?: Partial<{ id: string; name: string }>) {
  const now = new Date();
  return Category.rehydrate({
    id: overrides?.id ?? '00000000-0000-4000-8000-000000000000',
    name: overrides?.name ?? 'Eletrônicos',
    createdAt: now,
    updatedAt: now,
  });
}

describe('CategoriesService', () => {
  let repo: jest.Mocked<CategoryRepositoryPort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let service: CategoriesService;

  beforeEach(() => {
    repo = {
      create: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByName: jest.fn(),
    } as any;

    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    service = new CategoriesService(repo, cacheService);
  });

  describe('create', () => {
    it('should create when name is unique', async () => {
      repo.findByName.mockResolvedValue(null);
      repo.create.mockResolvedValue(makeEntity({ name: 'Eletrônicos' }));

      const out = await service.create({ name: '  Eletrônicos  ' } as any);

      expect(repo.findByName).toHaveBeenCalledWith('Eletrônicos');
      expect(repo.create).toHaveBeenCalledWith({ name: 'Eletrônicos' });
      expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
      expect(cacheService.delByPrefix).toHaveBeenCalledWith('categories:list:');
      expect(out.name).toBe('Eletrônicos');
    });

    it('should throw when name already exists', async () => {
      repo.findByName.mockResolvedValue(makeEntity({ id: '1', name: 'Eletrônicos' }));

      await expect(service.create({ name: 'Eletrônicos' } as any)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('findOne', () => {
    it('should return category when found', async () => {
      repo.findById.mockResolvedValue(makeEntity());
      const out = await service.findOne('id');
      expect(out.id).toBeDefined();
    });

    it('should throw not found when missing', async () => {
      repo.findById.mockResolvedValue(null);
      await expect(service.findOne('id')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return cached paged response when cache hits', async () => {
      const cached = new PagedResponseDto({
        data: [{ id: '1', name: 'Eletrônicos', createdAt: new Date(), updatedAt: new Date() }],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 } as any,
      });
      cacheService.get.mockResolvedValue(cached);

      const out = await service.findAll({ page: 1, limit: 10, sortBy: 'name', sortDir: 'asc' });

      expect(cacheService.get).toHaveBeenCalledWith(
        'categories:list:limit=10:page=1:sortBy=name:sortDir=asc',
      );
      expect(repo.findAll).not.toHaveBeenCalled();
      expect(out).toEqual(cached);
    });

    it('should fetch and cache paged response when cache misses', async () => {
      cacheService.get.mockResolvedValue(null);
      repo.findAll.mockResolvedValue(
        new PagedResponseDto({
          data: [makeEntity()],
          meta: { page: 1, limit: 10, total: 1, totalPages: 1 } as any,
        }),
      );

      const out = await service.findAll({ page: 1, limit: 10, search: 'ele' } as any);

      expect(cacheService.get).toHaveBeenCalledWith(
        'categories:list:limit=10:page=1:search=ele',
      );
      expect(repo.findAll).toHaveBeenCalledTimes(1);
      expect(cacheService.set).toHaveBeenCalledWith(
        'categories:list:limit=10:page=1:search=ele',
        out,
        expect.any(Number),
      );
    });
  });

  describe('update', () => {
    it('should no-op when dto has no name', async () => {
      const entity = makeEntity({ name: 'Ar' });
      repo.findById.mockResolvedValue(entity);

      const out = await service.update(entity.id, {} as any);
      expect(repo.update).not.toHaveBeenCalled();
      expect(out.name).toBe('Ar');
    });

    it('should update when name is the same after trim', async () => {
      const entity = makeEntity({ name: 'Eletrônicos' });
      repo.findById.mockResolvedValue(entity);
      repo.findByName.mockResolvedValue(entity);
      repo.update.mockResolvedValue(entity);

      const out = await service.update(entity.id, { name: '  Eletrônicos  ' } as any);
      expect(repo.update).toHaveBeenCalledWith(entity.id, { name: 'Eletrônicos' });
      expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
      expect(cacheService.delByPrefix).toHaveBeenCalledWith('categories:list:');
      expect(out.name).toBe('Eletrônicos');
    });

    it('should throw when updating to an existing name of another id', async () => {
      const entity = makeEntity({ id: 'A', name: 'Antiga' });
      repo.findById.mockResolvedValue(entity);

      repo.findByName.mockResolvedValue(makeEntity({ id: 'B', name: 'Nova' }));

      await expect(service.update('A', { name: 'Nova' } as any)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('should update when valid and unique', async () => {
      const entity = makeEntity({ id: 'A', name: 'Antiga' });
      repo.findById.mockResolvedValue(entity);
      repo.findByName.mockResolvedValue(null);
      repo.update.mockResolvedValue(makeEntity({ id: 'A', name: 'Nova' }));

      const out = await service.update('A', { name: '  Nova  ' } as any);

      expect(repo.update).toHaveBeenCalledWith('A', { name: 'Nova' });
      expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
      expect(cacheService.delByPrefix).toHaveBeenCalledWith('categories:list:');
      expect(out.name).toBe('Nova');
    });
  });

  describe('remove', () => {
    it('should delete when found', async () => {
      const entity = makeEntity();
      repo.findById.mockResolvedValue(entity);
      repo.delete.mockResolvedValue(entity);

      const out = await service.remove(entity.id);
      expect(repo.delete).toHaveBeenCalledWith(entity.id);
      expect(cacheService.del).toHaveBeenCalledWith('dashboard:summary');
      expect(cacheService.delByPrefix).toHaveBeenCalledWith('categories:list:');
      expect(out.id).toBe(entity.id);
    });

    it('should throw not found when missing', async () => {
      repo.findById.mockResolvedValue(null);
      await expect(service.remove('id')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
