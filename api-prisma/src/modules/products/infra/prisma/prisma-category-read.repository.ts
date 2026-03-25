import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import type { CategoryReadRepositoryPort } from '../../application/ports/category-read-repository.port';

@Injectable()
export class PrismaCategoryReadRepository implements CategoryReadRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.category.count({ where: { id } });
    return count > 0;
  }
}
