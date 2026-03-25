import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { GlobalExceptionFilter } from './global-exception.filter';
import { AppLogger } from '../logging/logger.service';
import { RequestContextStore } from '../request-context/request-context.store';

describe('GlobalExceptionFilter', () => {
  let logger: jest.Mocked<AppLogger>;
  let filter: GlobalExceptionFilter;
  let status: jest.Mock;
  let json: jest.Mock;
  let host: ArgumentsHost;

  beforeEach(() => {
    logger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as any;

    status = jest.fn().mockReturnThis();
    json = jest.fn().mockReturnThis();

    filter = new GlobalExceptionFilter(logger);
  });

  function makeHost(exceptionHeaders?: Record<string, string>) {
    const response = { status, json };
    const request = {
      headers: exceptionHeaders ?? { 'x-request-id': 'req-1' },
      method: 'GET',
      url: '/v1/customers/123',
    };

    host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => request,
      }),
    } as ArgumentsHost;
  }

  it('should preserve status and body for HttpException', () => {
    makeHost();
    const exception = new HttpException(
      { statusCode: 404, message: 'Customer not found', error: 'Not Found' },
      HttpStatus.NOT_FOUND,
    );

    RequestContextStore.run({ requestId: 'req-1', correlationId: 'req-1' }, () => {
      filter.catch(exception, host);
    });

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      success: false,
      data: null,
      error: {
        message: 'Customer not found',
        details: {
          statusCode: 404,
          message: 'Customer not found',
          error: 'Not Found',
        },
      },
      correlationId: 'req-1',
      timestamp: expect.any(String),
    });
  });

  it('should return 500 body for generic error', () => {
    makeHost();

    RequestContextStore.run({ requestId: 'req-1', correlationId: 'req-1' }, () => {
      filter.catch(new Error('database is down'), host);
    });

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      success: false,
      data: null,
      error: {
        message: 'Internal server error',
      },
      correlationId: 'req-1',
      timestamp: expect.any(String),
    });
  });

  it('should call AppLogger.error for generic error', () => {
    makeHost({ 'x-request-id': 'req-99' });
    const error = new Error('database is down');

    RequestContextStore.run({ requestId: 'req-99', correlationId: 'req-99' }, () => {
      filter.catch(error, host);
    });

    expect(logger.error).toHaveBeenCalledWith(
      'unhandled_exception',
      expect.objectContaining({
        requestId: 'req-99',
        method: 'GET',
        path: '/v1/customers/123',
        error: expect.objectContaining({
          name: 'Error',
          message: 'database is down',
          stack: expect.any(String),
        }),
      }),
    );
  });
});
