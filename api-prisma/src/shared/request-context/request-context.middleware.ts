import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { RequestContextStore } from './request-context.store';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = this.getHeader(req, 'x-request-id') ?? randomUUID();
    const correlationId = this.getHeader(req, 'x-correlation-id') ?? requestId;

    res.setHeader('x-request-id', requestId);
    res.setHeader('x-correlation-id', correlationId);

    RequestContextStore.run(
      {
        requestId,
        correlationId,
        method: req.method,
        path: req.originalUrl ?? req.url,
      },
      () => next(),
    );
  }

  private getHeader(req: Request, key: string): string | undefined {
    const value = req.headers[key];
    if (Array.isArray(value)) {
      return value[0];
    }

    return typeof value === 'string' ? value : undefined;
  }
}
