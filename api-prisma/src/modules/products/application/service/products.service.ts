import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { buildQueryCacheKey } from '../../../../shared/cache/cache-key.factory';
import { getCacheTtlSeconds } from '../../../../shared/cache/cache.config';
import { PRODUCTS_LIST_CACHE_PREFIX } from '../../../../shared/cache/cache.constants';
import { invalidateProductsCaches } from '../../../../shared/cache/cache.utils';
import type { CacheServicePort } from '../../../../shared/cache/cache-service.port';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { Product } from '../../domain/entities/product.entity';
import { ProductOutputMapper } from '../mappers/product-output.mapper';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductOutputDto } from '../dto/product-output.dto';
import { ProductQueryDto } from '../dto/product-query.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import type { CategoryReadRepositoryPort } from '../ports/category-read-repository.port';
import type { ProductPagedQuery, ProductRepositoryPort } from '../ports/product-repository.port';
import type { ProductServicePort } from '../ports/product-service.port';

@Injectable()
export class ProductsService implements ProductServicePort {
  constructor(
    @Inject(TOKENS.PRODUCTS_REPOSITORY)
    private readonly repo: ProductRepositoryPort,
    @Inject(TOKENS.CATEGORY_READ_REPOSITORY)
    private readonly categoryReadRepo: CategoryReadRepositoryPort,
    @Inject(TOKENS.CACHE_SERVICE)
    private readonly cacheService: CacheServicePort,
    private readonly outputMapper: ProductOutputMapper,
  ) {}

  async create(dto: CreateProductDto): Promise<ProductOutputDto> {
    const draft = Product.createNew({ name: dto.name, categoryId: dto.categoryId });

    const categoryExists = await this.categoryReadRepo.exists(draft.categoryId);
    if (!categoryExists) {
      throw new BadRequestException('Category does not exist');
    }

    const created = await this.repo.create(draft);
    await invalidateProductsCaches(this.cacheService);
    return this.outputMapper.toOutput(created);
  }

  async findAll(query: ProductQueryDto): Promise<PagedResponseDto<ProductOutputDto>> {
    const allowedSortBy: NonNullable<ProductPagedQuery['sortBy']>[] = [
      'name',
      'createdAt',
      'updatedAt',
    ];

    const normalizedSortBy = allowedSortBy.includes(
      query.sortBy as NonNullable<ProductPagedQuery['sortBy']>,
    )
      ? (query.sortBy as NonNullable<ProductPagedQuery['sortBy']>)
      : undefined;

    const pagedQuery = {
      page: query.page,
      limit: query.limit,
      search: query.search,
      categoryId: query.categoryId,
      sortBy: normalizedSortBy,
      sortDir: query.sortDir,
    };

    const cacheKey = buildQueryCacheKey(PRODUCTS_LIST_CACHE_PREFIX, pagedQuery);
    const cached = await this.cacheService.get<PagedResponseDto<ProductOutputDto>>(cacheKey);
    if (cached) {
      return cached;
    }

    const paged = await this.repo.findAll(pagedQuery);

    const response = new PagedResponseDto<ProductOutputDto>({
      data: this.outputMapper.toOutputList(paged.data),
      meta: paged.meta,
    });

    await this.cacheService.set(cacheKey, response, getCacheTtlSeconds());
    return response;
  }

  async findOne(id: string): Promise<ProductOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Product not found');

    return this.outputMapper.toOutput(found);
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Product not found');

    const draft = Product.rehydrate({
      id: found.id,
      name: found.name,
      categoryId: found.categoryId,
      createdAt: found.createdAt,
      updatedAt: found.updatedAt,
    });

    if (dto.name !== undefined) draft.rename(dto.name);

    if (dto.categoryId !== undefined) {
      const categoryExists = await this.categoryReadRepo.exists(dto.categoryId);
      if (!categoryExists) {
        throw new BadRequestException('Category does not exist');
      }

      draft.changeCategory(dto.categoryId);
    }

    const updated = await this.repo.update(id, {
      name: draft.name,
      categoryId: draft.categoryId,
    });

    await invalidateProductsCaches(this.cacheService);
    return this.outputMapper.toOutput(updated);
  }

  async remove(id: string): Promise<ProductOutputDto> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Product not found');

    const deleted = await this.repo.delete(id);
    await invalidateProductsCaches(this.cacheService);
    return this.outputMapper.toOutput(deleted);
  }
}
