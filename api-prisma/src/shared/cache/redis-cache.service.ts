import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { RedisClientType, createClient } from 'redis';
import { AppLogger } from '../logging/logger.service';
import { getRedisUrl, isCacheEnabled } from './cache.config';
import { CacheServicePort } from './cache-service.port';

@Injectable()
export class RedisCacheService implements CacheServicePort, OnModuleInit, OnModuleDestroy {
  private client: RedisClientType | null = null;
  private available = false;

  constructor(private readonly logger: AppLogger) {}

  async onModuleInit(): Promise<void> {
    if (!isCacheEnabled()) {
      this.logger.warn('cache_disabled', {
        context: RedisCacheService.name,
      });
      return;
    }

    this.client = createClient({
      url: getRedisUrl(),
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 500, 5000),
      },
    });

    this.client.on('error', (error) => {
      this.available = false;
      this.logger.error('redis_cache_error', {
        context: RedisCacheService.name,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
      });
    });

    try {
      await this.client.connect();
      this.available = true;
      this.logger.log('redis_cache_connected', {
        context: RedisCacheService.name,
        redisUrl: getRedisUrl(),
      });
    } catch (error) {
      this.available = false;
      this.logger.warn('redis_cache_unavailable', {
        context: RedisCacheService.name,
        redisUrl: getRedisUrl(),
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.client) return;

    await this.client.quit().catch(() => undefined);
    this.available = false;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isReady()) return null;

    try {
      const value = await this.client!.get(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      this.logger.warn('redis_cache_get_failed', {
        context: RedisCacheService.name,
        key,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    if (!this.isReady()) return;

    try {
      const payload = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client!.set(key, payload, { EX: ttlSeconds });
        return;
      }

      await this.client!.set(key, payload);
    } catch (error) {
      this.logger.warn('redis_cache_set_failed', {
        context: RedisCacheService.name,
        key,
        ttlSeconds,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isReady()) return;

    try {
      await this.client!.del(key);
    } catch (error) {
      this.logger.warn('redis_cache_del_failed', {
        context: RedisCacheService.name,
        key,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async delMany(keys: string[]): Promise<void> {
    if (!this.isReady() || keys.length === 0) return;

    try {
      await this.client!.del(keys);
    } catch (error) {
      this.logger.warn('redis_cache_del_many_failed', {
        context: RedisCacheService.name,
        keys,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async delByPrefix(prefix: string): Promise<void> {
    if (!this.isReady()) return;

    try {
      const keys: string[] = [];

      for await (const key of this.client!.scanIterator({
        MATCH: `${prefix}*`,
        COUNT: 100,
      })) {
        keys.push(String(key));
      }

      if (keys.length === 0) {
        return;
      }

      await this.client!.del(keys);
    } catch (error) {
      this.logger.warn('redis_cache_del_by_prefix_failed', {
        context: RedisCacheService.name,
        prefix,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async increment(key: string, ttlSeconds: number): Promise<number> {
    if (!this.isReady()) return 0;

    try {
      const count = await this.client!.incr(key);
      if (count === 1) {
        await this.client!.expire(key, ttlSeconds);
      }

      return count;
    } catch (error) {
      this.logger.warn('redis_cache_increment_failed', {
        context: RedisCacheService.name,
        key,
        ttlSeconds,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
      return 0;
    }
  }

  private isReady(): boolean {
    return Boolean(this.client && this.available && this.client.isReady);
  }
}
