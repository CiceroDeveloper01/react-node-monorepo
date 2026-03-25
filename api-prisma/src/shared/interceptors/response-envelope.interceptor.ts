import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RequestContextStore } from '../request-context/request-context.store';

@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    return next.handle().pipe(
      map((data) => {
        if (this.isWrapped(data)) {
          return data;
        }

        const currentContext = RequestContextStore.get();
        return {
          success: true,
          data,
          error: null,
          correlationId: currentContext?.correlationId ?? null,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }

  private isWrapped(value: unknown): boolean {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      'success' in candidate &&
      'data' in candidate &&
      'error' in candidate &&
      'correlationId' in candidate &&
      'timestamp' in candidate
    );
  }

}
