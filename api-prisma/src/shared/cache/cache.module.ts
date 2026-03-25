import { Global, Module } from '@nestjs/common';
import { AppLogger } from '../logging/logger.service';
import { TOKENS } from '../tokens/tokens';
import { RedisCacheService } from './redis-cache.service';

@Global()
@Module({
  providers: [
    AppLogger,
    {
      provide: TOKENS.CACHE_SERVICE,
      useClass: RedisCacheService,
    },
  ],
  exports: [TOKENS.CACHE_SERVICE],
})
export class CacheModule {}
