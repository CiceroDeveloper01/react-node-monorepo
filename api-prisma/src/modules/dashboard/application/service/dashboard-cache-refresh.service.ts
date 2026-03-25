import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { getDashboardSummaryRefreshIntervalMs } from '../../../../shared/cache/cache.config';
import { DASHBOARD_SUMMARY_CACHE_KEY } from '../../../../shared/cache/cache.constants';
import { AppLogger } from '../../../../shared/logging/logger.service';
import { TOKENS } from '../../../../shared/tokens/tokens';
import type { DashboardServicePort } from '../ports/dashboard-service.port';

const DASHBOARD_CACHE_REFRESH_JOB_NAME = 'dashboard-cache-refresh';

@Injectable()
export class DashboardCacheRefreshService implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    @Inject(TOKENS.DASHBOARD_SERVICE)
    private readonly dashboardService: DashboardServicePort,
    private readonly logger: AppLogger,
  ) {}

  onModuleInit(): void {
    const intervalMs = getDashboardSummaryRefreshIntervalMs();
    const interval = setInterval(() => {
      void this.refresh();
    }, intervalMs);

    this.schedulerRegistry.addInterval(DASHBOARD_CACHE_REFRESH_JOB_NAME, interval);

    this.logger.log('dashboard_cache_refresh_job_registered', {
      context: DashboardCacheRefreshService.name,
      jobName: DASHBOARD_CACHE_REFRESH_JOB_NAME,
      intervalMs,
    });
  }

  onModuleDestroy(): void {
    if (!this.schedulerRegistry.doesExist('interval', DASHBOARD_CACHE_REFRESH_JOB_NAME)) {
      return;
    }

    this.schedulerRegistry.deleteInterval(DASHBOARD_CACHE_REFRESH_JOB_NAME);
  }

  async refresh(): Promise<void> {
    try {
      await this.dashboardService.refreshSummaryCache();
      this.logger.log('dashboard_cache_refresh_job_succeeded', {
        context: DashboardCacheRefreshService.name,
        jobName: DASHBOARD_CACHE_REFRESH_JOB_NAME,
      });
    } catch (error) {
      this.logger.error('dashboard_cache_refresh_job_failed', {
        context: DashboardCacheRefreshService.name,
        jobName: DASHBOARD_CACHE_REFRESH_JOB_NAME,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
