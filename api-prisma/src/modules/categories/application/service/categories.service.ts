import {
  BadRequestException, Inject, Injectable, NotFoundException,
} from '@nestjs/common';
import { buildQueryCacheKey } from '../../../../shared/cache/cache-key.factory';
import { getCacheTtlSeconds } from '../../../../shared/cache/cache.config';
import { CATEGORIES_LIST_CACHE_PREFIX } from '../../../../shared/cache/cache.constants';
import { invalidateCategoriesCaches } from '../../../../shared/cache/cache.utils';
import type { CacheServicePort } from '../../../../shared/cache/cache-service.port';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CategoryServicePort } from '../ports/category-service.port';
import type {
  CategoryPagedQuery,
  CategoryRepositoryPort,
} from '../ports/category-repository.port';
import { CategoryQueryDto } from '../dto/category-query.dto';
import { CategoryOutput } from '../dto/category-output.dto';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { Category } from '../../domain/entities/category.entity';
import { Traceable } from '../../../../../observability';

@Traceable({ include: ['findAll', 'findOne', 'create', 'update', 'remove'] })
@Injectable()
export class CategoriesService implements CategoryServicePort {
  constructor(
    @Inject(TOKENS.CATEGORIES_REPOSITORY)
    private readonly repo: CategoryRepositoryPort,
    @Inject(TOKENS.CACHE_SERVICE)
    private readonly cacheService: CacheServicePort,
  ) {}

  private toOutput(entity: Category): CategoryOutput {
    return {
      id: entity.id,
      name: entity.name,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  async create(dto: CreateCategoryDto): Promise<CategoryOutput> {
    const draft = Category.createNew({ name: dto.name });

    const existing = await this.repo.findByName(draft.name);
    if (existing) throw new BadRequestException('Category name already exists');

    const created = await this.repo.create({ name: draft.name });
    await invalidateCategoriesCaches(this.cacheService);
    return this.toOutput(created);
  }

  async findAll(query: CategoryQueryDto): Promise<PagedResponseDto<CategoryOutput>> {
    const allowedSortBy: NonNullable<CategoryPagedQuery['sortBy']>[] = [
      'name',
      'createdAt',
      'updatedAt',
    ];

    const normalizedSortBy = allowedSortBy.includes(
      query.sortBy as NonNullable<CategoryPagedQuery['sortBy']>,
    )
      ? (query.sortBy as NonNullable<CategoryPagedQuery['sortBy']>)
      : undefined;

    const pagedQuery: CategoryPagedQuery = {
      page: query.page,
      limit: query.limit,
      search: query.search,
      sortBy: normalizedSortBy,
      sortDir: query.sortDir,
    };

    const cacheKey = buildQueryCacheKey(CATEGORIES_LIST_CACHE_PREFIX, pagedQuery);
    const cached = await this.cacheService.get<PagedResponseDto<CategoryOutput>>(cacheKey);
    if (cached) {
      return cached;
    }

    const paged = await this.repo.findAll(pagedQuery);
    const response = new PagedResponseDto<CategoryOutput>({
      data: paged.data.map((e) => this.toOutput(e)),
      meta: paged.meta,
    });

    await this.cacheService.set(cacheKey, response, getCacheTtlSeconds());
    return response;
  }

  async findOne(id: string): Promise<CategoryOutput> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Category not found');
    return this.toOutput(found);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryOutput> {
    const entity = await this.repo.findById(id);
    if (!entity) throw new NotFoundException('Category not found');

    // nothing to update
    if (!dto.name) return this.toOutput(entity);

    // domain rule
    entity.rename(dto.name);

    // uniqueness (application rule)
    const existing = await this.repo.findByName(entity.name);
    if (existing && existing.id !== id) {
      throw new BadRequestException('Category name already exists');
    }

    const updated = await this.repo.update(id, { name: entity.name });
    await invalidateCategoriesCaches(this.cacheService);
    return this.toOutput(updated);
  }

  async remove(id: string): Promise<CategoryOutput> {
    const entity = await this.repo.findById(id);
    if (!entity) throw new NotFoundException('Category not found');

    const removed = await this.repo.delete(id);
    await invalidateCategoriesCaches(this.cacheService);
    return this.toOutput(removed);
  }
}
