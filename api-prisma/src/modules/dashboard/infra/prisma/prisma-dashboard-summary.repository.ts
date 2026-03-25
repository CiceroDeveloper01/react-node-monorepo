import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import { DashboardSummaryRepositoryPort } from '../../application/ports/dashboard-summary-repository.port';
import { DashboardSummary } from '../../domain/entities/dashboard-summary.entity';

const RECENT_ITEMS_LIMIT = 5;

@Injectable()
export class PrismaDashboardSummaryRepository implements DashboardSummaryRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<DashboardSummary> {
    const [
      categoriesCount,
      customersCount,
      suppliersCount,
      productsCount,
      recentCustomers,
      recentProducts,
    ] = await Promise.all([
      this.prisma.category.count(),
      this.prisma.customer.count(),
      this.prisma.supplier.count(),
      this.prisma.product.count(),
      this.prisma.customer.findMany({
        orderBy: { createdAt: 'desc' },
        take: RECENT_ITEMS_LIMIT,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
      }),
      this.prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        take: RECENT_ITEMS_LIMIT,
        select: {
          id: true,
          name: true,
          createdAt: true,
          category: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

    return DashboardSummary.create({
      categoriesCount,
      customersCount,
      suppliersCount,
      productsCount,
      recentCustomers: recentCustomers.map((customer) => ({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        createdAt: customer.createdAt,
      })),
      recentProducts: recentProducts.map((product) => ({
        id: product.id,
        name: product.name,
        categoryName: product.category.name,
        createdAt: product.createdAt,
      })),
    });
  }
}
