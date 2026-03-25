import {
  DEFAULT_CACHE_REFRESH_INTERVAL_MS,
  DEFAULT_CACHE_TTL_SECONDS,
} from './cache.constants';

export function isCacheEnabled(): boolean {
  return (process.env.CACHE_ENABLED ?? 'true').toLowerCase() === 'true';
}

export function getRedisUrl(): string {
  if (process.env.REDIS_URL) {
    return process.env.REDIS_URL;
  }

  const host = process.env.REDIS_HOST ?? '127.0.0.1';
  const port = process.env.REDIS_PORT ?? '6379';
  const password = process.env.REDIS_PASSWORD;
  const db = process.env.REDIS_DB ?? '0';

  if (password) {
    return `redis://:${password}@${host}:${port}/${db}`;
  }

  return `redis://${host}:${port}/${db}`;
}

export function getDashboardSummaryTtlSeconds(): number {
  const value = Number(
    process.env.DASHBOARD_SUMMARY_CACHE_TTL_SECONDS ??
      process.env.DASHBOARD_CACHE_TTL_SECONDS ??
      String(getCacheTtlSeconds()),
  );
  return Number.isFinite(value) && value > 0 ? value : getCacheTtlSeconds();
}

export function getCacheTtlSeconds(): number {
  const value = Number(process.env.REDIS_CACHE_TTL_SECONDS ?? String(DEFAULT_CACHE_TTL_SECONDS));
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_CACHE_TTL_SECONDS;
}

export function getDashboardSummaryRefreshIntervalMs(): number {
  const value = Number(
    process.env.REDIS_CACHE_REFRESH_INTERVAL_MS ?? String(DEFAULT_CACHE_REFRESH_INTERVAL_MS),
  );
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_CACHE_REFRESH_INTERVAL_MS;
}
