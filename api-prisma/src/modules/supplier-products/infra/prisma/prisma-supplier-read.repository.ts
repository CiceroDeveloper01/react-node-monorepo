import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import type { SupplierReadRepositoryPort } from '../../application/ports/supplier-read-repository.port';

@Injectable()
export class PrismaSupplierReadRepository implements SupplierReadRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.supplier.count({ where: { id } });
    return count > 0;
  }
}
