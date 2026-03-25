import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import type { ProductReadRepositoryPort } from '../../application/ports/product-read-repository.port';

@Injectable()
export class PrismaProductReadRepository implements ProductReadRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.product.count({ where: { id } });
    return count > 0;
  }
}
