import { SupplierProduct } from '../../domain/entities/supplier-product.entity';

export type CreateSupplierProductData = {
  supplierId: string;
  productId: string;
  cost: number;
  leadTimeDays?: number;
  minOrderQty?: number;
  supplierSku?: string;
  isPreferred: boolean;
};

export type UpdateSupplierProductData = {
  cost?: number;
  leadTimeDays?: number;
  minOrderQty?: number;
  supplierSku?: string;
  isPreferred?: boolean;
};

export interface SupplierProductRepositoryPort {
  create(data: CreateSupplierProductData): Promise<SupplierProduct>;
  findByIds(supplierId: string, productId: string): Promise<SupplierProduct | null>;
  findCatalogBySupplierId(supplierId: string): Promise<SupplierProduct[]>;
  update(
    supplierId: string,
    productId: string,
    data: UpdateSupplierProductData,
  ): Promise<SupplierProduct>;
  delete(supplierId: string, productId: string): Promise<SupplierProduct>;
  findPreferredByProductId(productId: string): Promise<SupplierProduct | null>;
}
