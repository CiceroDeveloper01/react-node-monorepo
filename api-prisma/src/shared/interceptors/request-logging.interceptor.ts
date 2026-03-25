import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AppLogger } from '../logging/logger.service';
import { RequestContextStore } from '../request-context/request-context.store';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: AppLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const req = context.switchToHttp().getRequest<Request & any>();
    const res = context.switchToHttp().getResponse<any>();

    return next.handle().pipe(
      tap({
        next: () => {
          const currentContext = RequestContextStore.get();
          this.logger.log('http_request', {
            requestId: currentContext?.requestId ?? req.headers['x-request-id'] ?? 'n/a',
            correlationId: currentContext?.correlationId ?? req.headers['x-correlation-id'] ?? 'n/a',
            method: (req as any).method,
            path: (req as any).url,
            statusCode: res.statusCode,
            durationMs: Date.now() - start,
          });
        },
      }),
    );
  }
}
