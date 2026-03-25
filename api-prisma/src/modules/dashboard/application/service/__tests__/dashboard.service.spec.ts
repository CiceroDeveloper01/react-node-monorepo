import { AppLogger } from '../../../../../shared/logging/logger.service';
import { DashboardService } from '../dashboard.service';
import { DashboardSummary } from '../../../domain/entities/dashboard-summary.entity';
import type { CacheServicePort } from '../../../../../shared/cache/cache-service.port';
import type { DashboardSummaryRepositoryPort } from '../../ports/dashboard-summary-repository.port';

function makeSummary() {
  return DashboardSummary.create({
    categoriesCount: 1,
    customersCount: 2,
    suppliersCount: 3,
    productsCount: 4,
    recentCustomers: [
      {
        id: 'c1',
        name: 'Joao',
        email: 'joao@email.com',
        createdAt: new Date('2026-03-09T00:00:00.000Z'),
      },
    ],
    recentProducts: [
      {
        id: 'p1',
        name: 'Notebook',
        categoryName: 'Informatica',
        createdAt: new Date('2026-03-09T00:00:00.000Z'),
      },
    ],
  });
}

describe('DashboardService', () => {
  let repository: jest.Mocked<DashboardSummaryRepositoryPort>;
  let cacheService: jest.Mocked<CacheServicePort>;
  let logger: jest.Mocked<AppLogger>;
  let service: DashboardService;

  beforeEach(() => {
    repository = {
      getSummary: jest.fn(),
    };

    cacheService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delMany: jest.fn(),
      delByPrefix: jest.fn(),
      increment: jest.fn(),
    };

    logger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as any;

    service = new DashboardService(repository, cacheService, logger);
  });

  it('should return cached dashboard summary when present', async () => {
    const cached = makeSummary().toOutput();
    cacheService.get.mockResolvedValue(cached);

    const result = await service.getSummary();

    expect(result).toEqual(cached);
    expect(repository.getSummary).not.toHaveBeenCalled();
    expect(cacheService.set).not.toHaveBeenCalled();
  });

  it('should fetch from repository and cache result when cache misses', async () => {
    const summary = makeSummary();
    cacheService.get.mockResolvedValue(null);
    repository.getSummary.mockResolvedValue(summary);

    const result = await service.getSummary();

    expect(result.categoriesCount).toBe(1);
    expect(repository.getSummary).toHaveBeenCalledTimes(1);
    expect(cacheService.set).toHaveBeenCalledTimes(1);
  });

  it('should refresh dashboard cache explicitly', async () => {
    const summary = makeSummary();
    repository.getSummary.mockResolvedValue(summary);

    const result = await service.refreshSummaryCache();

    expect(result).toEqual(summary.toOutput());
    expect(repository.getSummary).toHaveBeenCalledTimes(1);
    expect(cacheService.set).toHaveBeenCalledWith(
      'dashboard:summary',
      summary.toOutput(),
      expect.any(Number),
    );
    expect(logger.log).toHaveBeenCalledWith(
      'dashboard_summary_cache_refreshed',
      expect.objectContaining({
        context: DashboardService.name,
      }),
    );
  });
});
