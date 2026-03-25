import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma-module';
import { AppLogger } from '../../shared/logging/logger.service';
import { TOKENS } from '../../shared/tokens/tokens';
import { DashboardController } from './application/presentation/dashboard.controller';
import { DashboardCacheRefreshService } from './application/service/dashboard-cache-refresh.service';
import { DashboardService } from './application/service/dashboard.service';
import { PrismaDashboardSummaryRepository } from './infra/prisma/prisma-dashboard-summary.repository';

@Module({
  imports: [PrismaModule],
  controllers: [DashboardController],
  providers: [
    AppLogger,
    {
      provide: TOKENS.DASHBOARD_SUMMARY_REPOSITORY,
      useClass: PrismaDashboardSummaryRepository,
    },
    {
      provide: TOKENS.DASHBOARD_SERVICE,
      useClass: DashboardService,
    },
    DashboardCacheRefreshService,
  ],
  exports: [
    {
      provide: TOKENS.DASHBOARD_SERVICE,
      useClass: DashboardService,
    },
  ],
})
export class DashboardModule {}
