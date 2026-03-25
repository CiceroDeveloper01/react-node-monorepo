// observability/tracing.interceptor.ts
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import {
  context as otelContext,
  SpanStatusCode,
  trace,
} from '@opentelemetry/api';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

type HttpRequestLike = {
  method?: string;
  baseUrl?: string;
  route?: {
    path?: string;
  };
  originalUrl?: string;
  url?: string;
};

function normalizeRoutePath(request?: HttpRequestLike): string {
  const baseUrl = request?.baseUrl ?? '';
  const routePath = request?.route?.path;

  if (routePath) {
    if (routePath === '/' && baseUrl) {
      return baseUrl;
    }

    return `${baseUrl}${routePath}` || routePath;
  }

  return request?.originalUrl ?? request?.url ?? 'unknown';
}

@Injectable()
export class TracingInterceptor implements NestInterceptor {
  intercept(
    executionContext: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const tracer = trace.getTracer('http-interceptor');

    const request = executionContext
      .switchToHttp()
      .getRequest<HttpRequestLike>();
    const controllerName = executionContext.getClass().name;
    const handlerName = executionContext.getHandler().name;
    const method = request?.method ?? 'UNKNOWN';
    const route = normalizeRoutePath(request);

    const span = tracer.startSpan(`${method} ${route}`);
    const activeContext = trace.setSpan(otelContext.active(), span);

    span.setAttribute('http.method', method);
    span.setAttribute('http.route', route);
    span.setAttribute('nest.controller', controllerName);
    span.setAttribute('nest.handler', handlerName);

    return otelContext.with(activeContext, () =>
      next.handle().pipe(
        tap({
          next: () => {
            span.setStatus({ code: SpanStatusCode.OK });
            span.end();
          },
          error: (error) => {
            if (error instanceof Error) {
              span.recordException(error);
              span.setStatus({
                code: SpanStatusCode.ERROR,
                message: error.message,
              });
            } else {
              span.setStatus({ code: SpanStatusCode.ERROR });
            }

            span.end();
          },
        }),
      ),
    );
  }
}
