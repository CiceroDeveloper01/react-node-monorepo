import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma-module';
import { AppLogger } from '../../shared/logging/logger.service';
import { TOKENS } from '../../shared/tokens/tokens';
import { ProductsController } from './application/presentation/products.controller';
import { ProductOutputMapper } from './application/mappers/product-output.mapper';
import { ProductsService } from './application/service/products.service';
import { PrismaProductsRepository } from './infra/prisma/prisma-products.repository';
import { PrismaCategoryReadRepository } from './infra/prisma/prisma-category-read.repository';

@Module({
  imports: [PrismaModule],
  controllers: [ProductsController],
  providers: [
    AppLogger,
    { provide: TOKENS.PRODUCTS_REPOSITORY, useClass: PrismaProductsRepository },
    { provide: TOKENS.CATEGORY_READ_REPOSITORY, useClass: PrismaCategoryReadRepository },
    ProductOutputMapper,
    { provide: TOKENS.PRODUCTS_SERVICE, useClass: ProductsService },
  ],
  exports: [{ provide: TOKENS.PRODUCTS_SERVICE, useClass: ProductsService }],
})
export class ProductsModule {}
