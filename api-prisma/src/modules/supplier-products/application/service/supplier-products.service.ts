import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { CreateSupplierProductDto } from '../dto/create-supplier-product.dto';
import { SupplierProductCatalogOutputDto } from '../dto/supplier-product-catalog-output.dto';
import { SupplierProductOutputDto } from '../dto/supplier-product-output.dto';
import { UpdateSupplierProductDto } from '../dto/update-supplier-product.dto';
import type { ProductReadRepositoryPort } from '../ports/product-read-repository.port';
import type { SupplierProductRepositoryPort } from '../ports/supplier-product-repository.port';
import type { SupplierProductsServicePort } from '../ports/supplier-products-service.port';
import type { SupplierReadRepositoryPort } from '../ports/supplier-read-repository.port';
import { SupplierProduct } from '../../domain/entities/supplier-product.entity';

@Injectable()
export class SupplierProductsService implements SupplierProductsServicePort {
  constructor(
    @Inject(TOKENS.SUPPLIER_PRODUCTS_REPOSITORY)
    private readonly repo: SupplierProductRepositoryPort,
    @Inject(TOKENS.SUPPLIER_READ_REPOSITORY)
    private readonly supplierReadRepo: SupplierReadRepositoryPort,
    @Inject(TOKENS.PRODUCT_READ_REPOSITORY)
    private readonly productReadRepo: ProductReadRepositoryPort,
  ) {}

  private toOutput(entity: SupplierProduct): SupplierProductOutputDto {
    return {
      supplierId: entity.supplierId,
      productId: entity.productId,
      cost: entity.cost,
      leadTimeDays: entity.leadTimeDays,
      minOrderQty: entity.minOrderQty,
      supplierSku: entity.supplierSku,
      isPreferred: entity.isPreferred,
      productName: entity.productName,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private toCatalogOutput(entity: SupplierProduct): SupplierProductCatalogOutputDto {
    return {
      supplierId: entity.supplierId,
      productId: entity.productId,
      productName: entity.productName,
      cost: entity.cost,
      leadTimeDays: entity.leadTimeDays,
      minOrderQty: entity.minOrderQty,
      supplierSku: entity.supplierSku,
      isPreferred: entity.isPreferred,
    };
  }

  private async ensureSupplierAndProductExist(supplierId: string, productId: string): Promise<void> {
    const [supplierExists, productExists] = await Promise.all([
      this.supplierReadRepo.exists(supplierId),
      this.productReadRepo.exists(productId),
    ]);

    if (!supplierExists) {
      throw new BadRequestException('Supplier does not exist');
    }

    if (!productExists) {
      throw new BadRequestException('Product does not exist');
    }
  }

  private async ensurePreferredIsUnique(
    productId: string,
    supplierId: string,
    isPreferred: boolean,
  ): Promise<void> {
    if (!isPreferred) return;

    const preferred = await this.repo.findPreferredByProductId(productId);
    if (preferred && preferred.supplierId !== supplierId) {
      throw new BadRequestException('Another supplier is already preferred for this product');
    }
  }

  async findCatalog(supplierId: string): Promise<SupplierProductCatalogOutputDto[]> {
    const exists = await this.supplierReadRepo.exists(supplierId);
    if (!exists) {
      throw new BadRequestException('Supplier does not exist');
    }

    const rows = await this.repo.findCatalogBySupplierId(supplierId);
    return rows.map((row) => this.toCatalogOutput(row));
  }

  async create(supplierId: string, dto: CreateSupplierProductDto): Promise<SupplierProductOutputDto> {
    await this.ensureSupplierAndProductExist(supplierId, dto.productId);

    const duplicate = await this.repo.findByIds(supplierId, dto.productId);
    if (duplicate) {
      throw new BadRequestException('Supplier product link already exists');
    }

    const draft = SupplierProduct.createNew({
      supplierId,
      productId: dto.productId,
      cost: dto.cost,
      leadTimeDays: dto.leadTimeDays,
      minOrderQty: dto.minOrderQty,
      supplierSku: dto.supplierSku,
      isPreferred: dto.isPreferred,
    });

    await this.ensurePreferredIsUnique(draft.productId, draft.supplierId, draft.isPreferred);

    const created = await this.repo.create(draft);
    return this.toOutput(created);
  }

  async update(
    supplierId: string,
    productId: string,
    dto: UpdateSupplierProductDto,
  ): Promise<SupplierProductOutputDto> {
    const existing = await this.repo.findByIds(supplierId, productId);
    if (!existing) {
      throw new NotFoundException('Supplier product link not found');
    }

    existing.updateCommercialTerms({
      cost: dto.cost,
      leadTimeDays: dto.leadTimeDays,
      minOrderQty: dto.minOrderQty,
      supplierSku: dto.supplierSku,
      isPreferred: dto.isPreferred,
    });

    await this.ensurePreferredIsUnique(existing.productId, existing.supplierId, existing.isPreferred);

    const updated = await this.repo.update(supplierId, productId, {
      cost: existing.cost,
      leadTimeDays: existing.leadTimeDays,
      minOrderQty: existing.minOrderQty,
      supplierSku: existing.supplierSku,
      isPreferred: existing.isPreferred,
    });

    return this.toOutput(updated);
  }

  async markPreferred(supplierId: string, productId: string): Promise<SupplierProductOutputDto> {
    const existing = await this.repo.findByIds(supplierId, productId);
    if (!existing) {
      throw new NotFoundException('Supplier product link not found');
    }

    existing.markAsPreferred();

    await this.ensurePreferredIsUnique(existing.productId, existing.supplierId, true);

    const updated = await this.repo.update(supplierId, productId, {
      isPreferred: true,
    });

    return this.toOutput(updated);
  }

  async remove(supplierId: string, productId: string): Promise<SupplierProductOutputDto> {
    const existing = await this.repo.findByIds(supplierId, productId);
    if (!existing) {
      throw new NotFoundException('Supplier product link not found');
    }

    const deleted = await this.repo.delete(supplierId, productId);
    return this.toOutput(deleted);
  }
}
