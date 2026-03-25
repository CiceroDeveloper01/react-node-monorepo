import {
  CATEGORIES_LIST_CACHE_PREFIX,
  CUSTOMERS_LIST_CACHE_PREFIX,
  DASHBOARD_SUMMARY_CACHE_KEY,
  PRODUCTS_LIST_CACHE_PREFIX,
  SUPPLIERS_LIST_CACHE_PREFIX,
} from './cache.constants';
import { CacheServicePort } from './cache-service.port';

export async function invalidateDashboardSummaryCache(cacheService: CacheServicePort): Promise<void> {
  await cacheService.del(DASHBOARD_SUMMARY_CACHE_KEY);
}

export async function invalidateListCacheByPrefix(
  cacheService: CacheServicePort,
  prefix: string,
): Promise<void> {
  await cacheService.delByPrefix(prefix);
}

export async function invalidateCategoriesCaches(cacheService: CacheServicePort): Promise<void> {
  await Promise.all([
    invalidateDashboardSummaryCache(cacheService),
    invalidateListCacheByPrefix(cacheService, CATEGORIES_LIST_CACHE_PREFIX),
  ]);
}

export async function invalidateCustomersCaches(cacheService: CacheServicePort): Promise<void> {
  await Promise.all([
    invalidateDashboardSummaryCache(cacheService),
    invalidateListCacheByPrefix(cacheService, CUSTOMERS_LIST_CACHE_PREFIX),
  ]);
}

export async function invalidateSuppliersCaches(cacheService: CacheServicePort): Promise<void> {
  await Promise.all([
    invalidateDashboardSummaryCache(cacheService),
    invalidateListCacheByPrefix(cacheService, SUPPLIERS_LIST_CACHE_PREFIX),
  ]);
}

export async function invalidateProductsCaches(cacheService: CacheServicePort): Promise<void> {
  await Promise.all([
    invalidateDashboardSummaryCache(cacheService),
    invalidateListCacheByPrefix(cacheService, PRODUCTS_LIST_CACHE_PREFIX),
  ]);
}
