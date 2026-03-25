import { Inject, Injectable } from '@nestjs/common';
import {
  DASHBOARD_SUMMARY_CACHE_KEY,
  DEFAULT_CACHE_TTL_SECONDS,
} from '../../../../shared/cache/cache.constants';
import { getDashboardSummaryTtlSeconds } from '../../../../shared/cache/cache.config';
import type { CacheServicePort } from '../../../../shared/cache/cache-service.port';
import { AppLogger } from '../../../../shared/logging/logger.service';
import { TOKENS } from '../../../../shared/tokens/tokens';
import { DashboardSummaryOutputDto } from '../dto/dashboard-summary-output.dto';
import type { DashboardSummaryRepositoryPort } from '../ports/dashboard-summary-repository.port';
import type { DashboardServicePort } from '../ports/dashboard-service.port';

@Injectable()
export class DashboardService implements DashboardServicePort {
  constructor(
    @Inject(TOKENS.DASHBOARD_SUMMARY_REPOSITORY)
    private readonly summaryRepository: DashboardSummaryRepositoryPort,
    @Inject(TOKENS.CACHE_SERVICE)
    private readonly cacheService: CacheServicePort,
    private readonly logger: AppLogger,
  ) {}

  async getSummary(): Promise<DashboardSummaryOutputDto> {
    this.logger.log('dashboard_summary_fetch_started', {
      context: DashboardService.name,
    });

    const cached =
      await this.cacheService.get<DashboardSummaryOutputDto>(DASHBOARD_SUMMARY_CACHE_KEY);
    if (cached) {
      this.logger.log('dashboard_summary_cache_hit', {
        context: DashboardService.name,
        cacheKey: DASHBOARD_SUMMARY_CACHE_KEY,
      });
      return cached;
    }

    this.logger.log('dashboard_summary_cache_miss', {
      context: DashboardService.name,
      cacheKey: DASHBOARD_SUMMARY_CACHE_KEY,
    });

    const output = await this.refreshSummaryCache();

    this.logger.log('dashboard_summary_fetch_succeeded', {
      context: DashboardService.name,
      categoriesCount: output.categoriesCount,
      customersCount: output.customersCount,
      suppliersCount: output.suppliersCount,
      productsCount: output.productsCount,
      recentCustomersCount: output.recentCustomers.length,
      recentProductsCount: output.recentProducts.length,
    });

    return output;
  }

  async refreshSummaryCache(): Promise<DashboardSummaryOutputDto> {
    const summary = await this.summaryRepository.getSummary();
    const output = summary.toOutput();
    const ttlSeconds = getDashboardSummaryTtlSeconds() || DEFAULT_CACHE_TTL_SECONDS;

    await this.cacheService.set(DASHBOARD_SUMMARY_CACHE_KEY, output, ttlSeconds);

    this.logger.log('dashboard_summary_cache_refreshed', {
      context: DashboardService.name,
      cacheKey: DASHBOARD_SUMMARY_CACHE_KEY,
      ttlSeconds,
      categoriesCount: output.categoriesCount,
      customersCount: output.customersCount,
      suppliersCount: output.suppliersCount,
      productsCount: output.productsCount,
    });

    return output;
  }
}
