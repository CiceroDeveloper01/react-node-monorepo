import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma-module';
import { TOKENS } from '../../shared/tokens/tokens';
import { SupplierProductsController } from './application/presentation/supplier-products.controller';
import { SupplierProductsService } from './application/service/supplier-products.service';
import { PrismaProductReadRepository } from './infra/prisma/prisma-product-read.repository';
import { PrismaSupplierProductsRepository } from './infra/prisma/prisma-supplier-products.repository';
import { PrismaSupplierReadRepository } from './infra/prisma/prisma-supplier-read.repository';

@Module({
  imports: [PrismaModule],
  controllers: [SupplierProductsController],
  providers: [
    { provide: TOKENS.SUPPLIER_PRODUCTS_REPOSITORY, useClass: PrismaSupplierProductsRepository },
    { provide: TOKENS.SUPPLIER_READ_REPOSITORY, useClass: PrismaSupplierReadRepository },
    { provide: TOKENS.PRODUCT_READ_REPOSITORY, useClass: PrismaProductReadRepository },
    { provide: TOKENS.SUPPLIER_PRODUCTS_SERVICE, useClass: SupplierProductsService },
  ],
  exports: [{ provide: TOKENS.SUPPLIER_PRODUCTS_SERVICE, useClass: SupplierProductsService }],
})
export class SupplierProductsModule {}
