import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import type { PaymentTermRepositoryPort } from '../../application/ports/payment-term-repository.port';
import { PaymentTerm } from '../../domain/entities/payment-term.entity';

@Injectable()
export class PrismaPaymentTermsRepository implements PaymentTermRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<PaymentTerm | null> {
    const row = await this.prisma.paymentTerm.findUnique({ where: { id } });
    if (!row) return null;

    return PaymentTerm.rehydrate({
      id: row.id,
      name: row.name,
      installments: row.installments as { condition: string }[],
      active: row.active,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.paymentTerm.count({ where: { id } });
    return count > 0;
  }
}
