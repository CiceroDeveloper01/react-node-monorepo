import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma-service';
import type {
  CreateSupplierProductData,
  SupplierProductRepositoryPort,
  UpdateSupplierProductData,
} from '../../application/ports/supplier-product-repository.port';
import { SupplierProduct } from '../../domain/entities/supplier-product.entity';

type SupplierProductRow = {
  supplierId: string;
  productId: string;
  cost: any;
  leadTimeDays: number | null;
  minOrderQty: number | null;
  supplierSku: string | null;
  isPreferred: boolean;
  createdAt: Date;
  updatedAt: Date;
  product?: { id: string; name: string } | null;
};

@Injectable()
export class PrismaSupplierProductsRepository implements SupplierProductRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(row: SupplierProductRow): SupplierProduct {
    return SupplierProduct.rehydrate({
      supplierId: row.supplierId,
      productId: row.productId,
      cost: Number(row.cost),
      leadTimeDays: row.leadTimeDays,
      minOrderQty: row.minOrderQty,
      supplierSku: row.supplierSku,
      isPreferred: row.isPreferred,
      productName: row.product?.name,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async create(data: CreateSupplierProductData): Promise<SupplierProduct> {
    const row = await this.prisma.supplierProduct.create({
      data: {
        supplierId: data.supplierId,
        productId: data.productId,
        cost: data.cost,
        leadTimeDays: data.leadTimeDays,
        minOrderQty: data.minOrderQty,
        supplierSku: data.supplierSku,
        isPreferred: data.isPreferred,
      },
      include: {
        product: { select: { id: true, name: true } },
      },
    });

    return this.toEntity(row as SupplierProductRow);
  }

  async findByIds(supplierId: string, productId: string): Promise<SupplierProduct | null> {
    const row = await this.prisma.supplierProduct.findUnique({
      where: {
        supplierId_productId: { supplierId, productId },
      },
      include: {
        product: { select: { id: true, name: true } },
      },
    });

    return row ? this.toEntity(row as SupplierProductRow) : null;
  }

  async findCatalogBySupplierId(supplierId: string): Promise<SupplierProduct[]> {
    const rows = await this.prisma.supplierProduct.findMany({
      where: { supplierId },
      include: {
        product: { select: { id: true, name: true } },
      },
      orderBy: [{ isPreferred: 'desc' }, { updatedAt: 'desc' }],
    });

    return rows.map((row) => this.toEntity(row as SupplierProductRow));
  }

  async update(
    supplierId: string,
    productId: string,
    data: UpdateSupplierProductData,
  ): Promise<SupplierProduct> {
    const row = await this.prisma.supplierProduct.update({
      where: {
        supplierId_productId: { supplierId, productId },
      },
      data: {
        ...(data.cost !== undefined ? { cost: data.cost } : {}),
        ...(data.leadTimeDays !== undefined ? { leadTimeDays: data.leadTimeDays } : {}),
        ...(data.minOrderQty !== undefined ? { minOrderQty: data.minOrderQty } : {}),
        ...(data.supplierSku !== undefined ? { supplierSku: data.supplierSku } : {}),
        ...(data.isPreferred !== undefined ? { isPreferred: data.isPreferred } : {}),
      },
      include: {
        product: { select: { id: true, name: true } },
      },
    });

    return this.toEntity(row as SupplierProductRow);
  }

  async delete(supplierId: string, productId: string): Promise<SupplierProduct> {
    const row = await this.prisma.supplierProduct.delete({
      where: {
        supplierId_productId: { supplierId, productId },
      },
      include: {
        product: { select: { id: true, name: true } },
      },
    });

    return this.toEntity(row as SupplierProductRow);
  }

  async findPreferredByProductId(productId: string): Promise<SupplierProduct | null> {
    const row = await this.prisma.supplierProduct.findFirst({
      where: {
        productId,
        isPreferred: true,
      },
      include: {
        product: { select: { id: true, name: true } },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return row ? this.toEntity(row as SupplierProductRow) : null;
  }
}
