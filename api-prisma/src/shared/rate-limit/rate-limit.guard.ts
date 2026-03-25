import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { AppLogger } from '../logging/logger.service';
import { TOKENS } from '../tokens/tokens';
import type { CacheServicePort } from '../cache/cache-service.port';
import {
  getRateLimitAdmin,
  getRateLimitAnon,
  getRateLimitAuthUser,
  getRateLimitLogin,
  getRateLimitWindowSeconds,
} from './rate-limit.config';

type AuthenticatedRequest = {
  method?: string;
  originalUrl?: string;
  url?: string;
  ip?: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string | string[] | undefined>;
  user?: {
    id?: string;
    roles?: string[];
  };
};

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    @Inject(TOKENS.CACHE_SERVICE)
    private readonly cache: CacheServicePort,
    private readonly logger: AppLogger,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const endpoint = request.originalUrl ?? request.url ?? '/';
    if (endpoint.startsWith('/docs')) {
      return true;
    }

    const { key, limit, scope } = this.resolvePolicy(request, endpoint);
    const count = await this.cache.increment(key, getRateLimitWindowSeconds());

    if (count > limit) {
      this.logger.warn('rate_limit_exceeded', {
        context: RateLimitGuard.name,
        key,
        scope,
        limit,
        count,
        method: request.method,
        endpoint,
      });

      throw new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
    }

    return true;
  }

  private resolvePolicy(request: AuthenticatedRequest, endpoint: string): {
    key: string;
    limit: number;
    scope: string;
  } {
    const ip = this.resolveIp(request);
    const userId = request.user?.id;
    const roles = request.user?.roles ?? [];

    if (endpoint.startsWith('/auth/login')) {
      const identifier = String(request.body?.email ?? request.body?.identifier ?? 'anonymous')
        .toLowerCase()
        .trim();
      return {
        key: `rate:login:${ip}:${identifier}`,
        limit: getRateLimitLogin(),
        scope: 'login',
      };
    }

    if (userId && roles.includes('ADMIN')) {
      return {
        key: `rate:admin:${userId}`,
        limit: getRateLimitAdmin(),
        scope: 'admin',
      };
    }

    if (userId) {
      return {
        key: `rate:user:${userId}`,
        limit: getRateLimitAuthUser(),
        scope: 'user',
      };
    }

    return {
      key: `rate:anon:${ip}`,
      limit: getRateLimitAnon(),
      scope: 'anonymous',
    };
  }

  private resolveIp(request: AuthenticatedRequest): string {
    const forwardedFor = request.headers?.['x-forwarded-for'];
    if (Array.isArray(forwardedFor)) {
      return forwardedFor[0] ?? request.ip ?? 'unknown';
    }

    if (typeof forwardedFor === 'string') {
      return forwardedFor.split(',')[0]?.trim() || request.ip || 'unknown';
    }

    return request.ip ?? 'unknown';
  }
}
