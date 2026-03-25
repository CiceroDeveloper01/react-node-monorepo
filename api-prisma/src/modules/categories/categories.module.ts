import { Module } from '@nestjs/common';
import { AppLogger } from '../../shared/logging/logger.service';
import { TOKENS } from '../../shared/tokens/tokens';
import { CategoriesController } from './application/presentation/categories.controller';
import { CategoriesService } from './application/service/categories.service';
import { CategoryPrismaRepository } from './infra/prisma/prisma-categories.repository';

@Module({
  controllers: [CategoriesController],
  providers: [
    AppLogger,
    { provide: TOKENS.CATEGORIES_REPOSITORY, useClass: CategoryPrismaRepository },
    { provide: TOKENS.CATEGORIES_SERVICE, useClass: CategoriesService },
  ],
  exports: [{ provide: TOKENS.CATEGORIES_SERVICE, useClass: CategoriesService }],
})
export class CategoriesModule {}
