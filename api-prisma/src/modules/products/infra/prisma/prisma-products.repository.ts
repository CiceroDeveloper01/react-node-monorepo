import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import type {
  CreateProductData,
  ProductPagedQuery,
  ProductRepositoryPort,
  ProductWithCategory,
  UpdateProductData,
} from '../../application/ports/product-repository.port';

type ProductRow = {
  id: string;
  name: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class PrismaProductsRepository implements ProductRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  private toReadModel(row: ProductRow): ProductWithCategory {
    return {
      id: row.id,
      name: row.name,
      categoryId: row.categoryId,
      categoryName: row.category.name,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private readonly productSelect = {
    id: true,
    name: true,
    categoryId: true,
    createdAt: true,
    updatedAt: true,
    category: {
      select: {
        id: true,
        name: true,
      },
    },
  } as const;

  async create(data: CreateProductData): Promise<ProductWithCategory> {
    const row = await this.prisma.product.create({
      data: {
        name: data.name,
        categoryId: data.categoryId,
      },
      select: this.productSelect,
    });

    return this.toReadModel(row as ProductRow);
  }

  async findById(id: string): Promise<ProductWithCategory | null> {
    const row = await this.prisma.product.findUnique({ where: { id }, select: this.productSelect });
    return row ? this.toReadModel(row as ProductRow) : null;
  }

  async findByName(name: string): Promise<ProductWithCategory | null> {
    const row = await this.prisma.product.findFirst({
      where: {
        name: {
          equals: name.trim(),
          mode: 'insensitive',
        },
      },
      select: this.productSelect,
    });

    return row ? this.toReadModel(row as ProductRow) : null;
  }

  async update(id: string, data: UpdateProductData): Promise<ProductWithCategory> {
    const row = await this.prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      },
      select: this.productSelect,
    });

    return this.toReadModel(row as ProductRow);
  }

  async delete(id: string): Promise<ProductWithCategory> {
    const row = await this.prisma.product.delete({ where: { id }, select: this.productSelect });
    return this.toReadModel(row as ProductRow);
  }

  async findAll(query: ProductPagedQuery): Promise<PagedResponseDto<ProductWithCategory>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const search = query.search?.trim();
    const where = {
      ...(search
        ? {
          name: {
            contains: search,
            mode: 'insensitive' as const,
          },
        }
        : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    };

    const allowedSortBy: Record<string, true> = { name: true, createdAt: true, updatedAt: true };
    const sortBy = query.sortBy && allowedSortBy[query.sortBy] ? query.sortBy : 'name';
    const sortDir = query.sortDir === 'desc' ? 'desc' : 'asc';

    const [total, rows] = await Promise.all([
      this.prisma.product.count({ where: Object.keys(where).length > 0 ? where : undefined }),
      this.prisma.product.findMany({
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { [sortBy]: sortDir } as any,
        skip,
        take: limit,
        select: this.productSelect,
      }),
    ]);

    return new PagedResponseDto<ProductWithCategory>({
      data: rows.map((row) => this.toReadModel(row as ProductRow)),
      meta: new PageMetaDto({ page, limit, total }),
    });
  }
}
