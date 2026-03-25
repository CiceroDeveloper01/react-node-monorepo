// src/shared/errors/global-exception.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { AppLogger } from '../logging/logger.service';
import { RequestContextStore } from '../request-context/request-context.store';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLogger = new AppLogger()) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const currentContext = RequestContextStore.get();
    const requestId = req.headers['x-request-id']?.toString() ?? currentContext?.requestId ?? 'n/a';
    const correlationId =
      req.headers['x-correlation-id']?.toString() ?? currentContext?.correlationId ?? requestId;
    const method = req.method;
    const path = req.url;
    const errorName = (exception as any)?.name ?? 'UnknownError';
    const errorMessage = (exception as any)?.message ?? 'Unknown error';
    const stack = (exception as any)?.stack;

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();
      this.logger.error('http_exception_caught', {
        requestId,
        correlationId,
        method,
        path,
        error: {
          name: errorName,
          message: errorMessage,
          stack,
        },
        statusCode: status,
      });
      const responseMessage =
        typeof response === 'string'
          ? response
          : (response as any)?.message ?? errorMessage;
      const timestamp = new Date().toISOString();
      return res.status(status).json({
        success: false,
        data: null,
        error: {
          message: Array.isArray(responseMessage) ? 'Validation failed' : responseMessage,
          details: typeof response === 'object' ? response : undefined,
        },
        correlationId,
        timestamp,
      });
    }

    this.logger.error('unhandled_exception', {
      requestId,
      correlationId,
      method,
      path,
      error: {
        name: errorName,
        message: errorMessage,
        stack,
      },
    });

    const timestamp = new Date().toISOString();
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      data: null,
      error: {
        message: 'Internal server error',
      },
      correlationId,
      timestamp,
    });
  }
}
