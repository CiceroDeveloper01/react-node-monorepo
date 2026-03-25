import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../audit/audit.service';
import { RequestContextStore } from '../request-context/request-context.store';

type RequestLike = {
  method?: string;
  originalUrl?: string;
  url?: string;
  route?: { path?: string };
  params?: Record<string, string>;
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
  user?: { id?: string };
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<RequestLike>();

    return next.handle().pipe(
      tap({
        next: (result) => {
          const currentContext = RequestContextStore.get();
          const endpoint = request.originalUrl ?? request.url ?? '/';
          if (endpoint.startsWith('/docs')) {
            return;
          }

          const entityId =
            request.params?.id ??
            request.params?.userId ??
            request.params?.customerId ??
            request.params?.supplierId ??
            request.params?.productId;
          const inferredUserId =
            request.user?.id ??
            currentContext?.userId ??
            this.extractUserIdFromResult(result);
          const correlationId = this.resolveHeader(request.headers, 'x-correlation-id')
            ?? currentContext?.correlationId
            ?? this.resolveHeader(request.headers, 'x-request-id')
            ?? 'n/a';

          void this.auditService.record({
            userId: inferredUserId,
            action: this.resolveAction(request.method, endpoint),
            entity: this.resolveEntity(endpoint),
            entityId,
            method: request.method ?? 'UNKNOWN',
            endpoint,
            ip: this.resolveIp(request),
            correlationId,
          });
        },
      }),
    );
  }

  private extractUserIdFromResult(result: unknown): string | undefined {
    if (!result || typeof result !== 'object') {
      return undefined;
    }

    const candidate = result as Record<string, unknown>;
    const user = candidate.user as Record<string, unknown> | undefined;
    return typeof user?.id === 'string' ? user.id : undefined;
  }

  private resolveAction(method?: string, endpoint?: string): string {
    if (endpoint?.startsWith('/auth/')) {
      return endpoint.split('/').filter(Boolean).at(-1) ?? 'auth';
    }

    switch (method) {
      case 'POST':
        return 'create';
      case 'PUT':
      case 'PATCH':
        return 'update';
      case 'DELETE':
        return 'delete';
      case 'GET':
        return 'read';
      default:
        return 'unknown';
    }
  }

  private resolveEntity(endpoint?: string): string {
    if (!endpoint) {
      return 'unknown';
    }

    const segments = endpoint.split('?')[0].split('/').filter(Boolean);
    const filtered = segments.filter((segment) => segment !== 'v1');
    return filtered[0] ?? 'root';
  }

  private resolveIp(request: RequestLike): string | undefined {
    const forwardedFor = request.headers?.['x-forwarded-for'];
    if (Array.isArray(forwardedFor)) {
      return forwardedFor[0];
    }

    if (typeof forwardedFor === 'string') {
      return forwardedFor.split(',')[0]?.trim();
    }

    return request.ip;
  }

  private resolveHeader(
    headers: RequestLike['headers'],
    key: string,
  ): string | undefined {
    const value = headers?.[key];
    if (Array.isArray(value)) {
      return value[0];
    }

    return typeof value === 'string' ? value : undefined;
  }
}
