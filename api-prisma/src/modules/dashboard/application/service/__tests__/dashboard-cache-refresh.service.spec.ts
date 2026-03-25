import { SchedulerRegistry } from '@nestjs/schedule';
import { AppLogger } from '../../../../../shared/logging/logger.service';
import { DashboardCacheRefreshService } from '../dashboard-cache-refresh.service';
import { DashboardService } from '../dashboard.service';

describe('DashboardCacheRefreshService', () => {
  let schedulerRegistry: jest.Mocked<SchedulerRegistry>;
  let dashboardService: jest.Mocked<DashboardService>;
  let logger: jest.Mocked<AppLogger>;
  let service: DashboardCacheRefreshService;

  beforeEach(() => {
    schedulerRegistry = {
      addInterval: jest.fn(),
      deleteInterval: jest.fn(),
      doesExist: jest.fn().mockReturnValue(true),
    } as any;

    dashboardService = {
      refreshSummaryCache: jest.fn(),
    } as any;

    logger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as any;

    service = new DashboardCacheRefreshService(schedulerRegistry, dashboardService, logger);
  });

  it('should refresh dashboard cache and log success', async () => {
    dashboardService.refreshSummaryCache.mockResolvedValue({} as any);

    await service.refresh();

    expect(dashboardService.refreshSummaryCache).toHaveBeenCalledTimes(1);
    expect(logger.log).toHaveBeenCalledWith(
      'dashboard_cache_refresh_job_succeeded',
      expect.objectContaining({
        context: DashboardCacheRefreshService.name,
      }),
    );
  });

  it('should log error when refresh fails', async () => {
    dashboardService.refreshSummaryCache.mockRejectedValue(new Error('boom'));

    await service.refresh();

    expect(logger.error).toHaveBeenCalledWith(
      'dashboard_cache_refresh_job_failed',
      expect.objectContaining({
        context: DashboardCacheRefreshService.name,
      }),
    );
  });
});
