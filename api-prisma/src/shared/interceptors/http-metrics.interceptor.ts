import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { metrics } from '@opentelemetry/api';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

type HttpRequestLike = {
  method?: string;
  route?: {
    path?: string;
  };
  baseUrl?: string;
  originalUrl?: string;
  url?: string;
};

@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  private readonly meter = metrics.getMeter(process.env.SERVICE_NAME ?? 'monorepo-api');
  private readonly requestCounter = this.meter.createCounter('http.server.request.count', {
    description: 'Total de requests HTTP recebidas pela aplicacao',
  });
  private readonly requestDuration = this.meter.createHistogram('http.server.request.duration', {
    description: 'Duracao das requests HTTP em milissegundos',
    unit: 'ms',
  });

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const req = context.switchToHttp().getRequest<HttpRequestLike>();
    const res = context.switchToHttp().getResponse<{ statusCode?: number }>();

    return next.handle().pipe(
      finalize(() => {
        const method = req.method ?? 'UNKNOWN';
        const route = this.resolveRoute(req);
        const statusCode = res.statusCode ?? 500;
        const durationMs = Date.now() - start;
        const attributes = {
          'http.method': method,
          'http.route': route,
          'http.status_code': statusCode,
          'http.endpoint': `${method} ${route}`,
        };

        this.requestCounter.add(1, attributes);
        this.requestDuration.record(durationMs, attributes);
      }),
    );
  }

  private resolveRoute(req: HttpRequestLike): string {
    const routePath = req.route?.path;
    const baseUrl = req.baseUrl ?? '';

    if (routePath) {
      return `${baseUrl}${routePath}` || '/';
    }

    const rawPath = req.originalUrl ?? req.url ?? '/';
    return rawPath.split('?')[0] || '/';
  }
}
