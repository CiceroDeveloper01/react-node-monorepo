import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import { PageMetaDto } from '../../../../shared/pagination/page-meta.dto';
import { PagedResponseDto } from '../../../../shared/pagination/paged-response.dto';
import {
  CategoryRepositoryPort,
  CategoryPagedQuery,
} from '../../application/ports/category-repository.port';
import { Category } from '../../domain/entities/category.entity';
import { Traceable } from '../../../../../observability';

type CategoryRow = {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

@Traceable({
  include: ['findAll', 'findById', 'findByName', 'create', 'update', 'delete'],
})
@Injectable()
export class CategoryPrismaRepository implements CategoryRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(row: CategoryRow): Category {
    return Category.rehydrate({
      id: row.id,
      name: row.name,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async create(data: { name: string }): Promise<Category> {
    const row = await this.prisma.category.create({
      data: { name: data.name.trim() },
    });
    return this.toEntity(row);
  }

  async findById(id: string): Promise<Category | null> {
    const row = await this.prisma.category.findUnique({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async findByName(name: string): Promise<Category | null> {
    const normalized = name.trim();
    const row = await this.prisma.category.findUnique({ where: { name: normalized } });
    return row ? this.toEntity(row) : null;
  }

  async update(id: string, data: { name?: string }): Promise<Category> {
    const row = await this.prisma.category.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
      },
    });
    return this.toEntity(row);
  }

  async delete(id: string): Promise<Category> {
    const row = await this.prisma.category.delete({ where: { id } });
    return this.toEntity(row);
  }

  async findAll(query: CategoryPagedQuery): Promise<PagedResponseDto<Category>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const search = query.search?.trim();
    const where = search
      ? { name: { contains: search, mode: 'insensitive' as const } }
      : undefined;

    const allowedSortBy: Record<string, true> = { name: true, createdAt: true, updatedAt: true };
    const sortBy = query.sortBy && allowedSortBy[query.sortBy] ? query.sortBy : 'name';
    const sortDir = query.sortDir === 'desc' ? 'desc' : 'asc';

    const orderBy = { [sortBy]: sortDir } as any;

    const [total, rows] = await Promise.all([
      this.prisma.category.count({ where }),
      this.prisma.category.findMany({ where, orderBy, skip, take: limit }),
    ]);

    const data = rows.map((r) => this.toEntity(r));

    return new PagedResponseDto<Category>({
      data,
      meta: new PageMetaDto({ page, limit, total }),
    });
  }
}
