import { CreateSupplierProductDto } from '../dto/create-supplier-product.dto';
import { SupplierProductCatalogOutputDto } from '../dto/supplier-product-catalog-output.dto';
import { SupplierProductOutputDto } from '../dto/supplier-product-output.dto';
import { UpdateSupplierProductDto } from '../dto/update-supplier-product.dto';

export interface SupplierProductsServicePort {
  findCatalog(supplierId: string): Promise<SupplierProductCatalogOutputDto[]>;
  create(supplierId: string, dto: CreateSupplierProductDto): Promise<SupplierProductOutputDto>;
  update(
    supplierId: string,
    productId: string,
    dto: UpdateSupplierProductDto,
  ): Promise<SupplierProductOutputDto>;
  markPreferred(supplierId: string, productId: string): Promise<SupplierProductOutputDto>;
  remove(supplierId: string, productId: string): Promise<SupplierProductOutputDto>;
}
