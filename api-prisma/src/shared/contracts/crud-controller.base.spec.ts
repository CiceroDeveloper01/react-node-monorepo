import { AppLogger } from '../logging/logger.service';
import { CrudControllerBase } from './crud-controller.base';
import { RequestContextStore } from '../request-context/request-context.store';

class TestCrudController extends CrudControllerBase<any, any, any, any, any> {
  constructor(service: any, logger: AppLogger) {
    super(service, logger);
  }

  sanitize(value: unknown): unknown {
    return this.sanitizePayload(value);
  }
}

describe('CrudControllerBase', () => {
  let service: {
    create: jest.Mock;
    findAll: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };
  let logger: jest.Mocked<AppLogger>;
  let controller: TestCrudController;

  beforeEach(() => {
    service = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    logger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as any;

    controller = new TestCrudController(service, logger);
  });

  it('should call logger.log at start and success', async () => {
    service.create.mockResolvedValue({ id: '1' });

    const result = await RequestContextStore.run(
      {
        requestId: 'req-1',
        correlationId: 'corr-1',
        traceId: 'trace-1',
      },
      () => controller.create({ name: 'Joao' }),
    );

    expect(result).toEqual({ id: '1' });
    expect(logger.log).toHaveBeenCalledTimes(2);
    expect(logger.log).toHaveBeenNthCalledWith(
      1,
      'crud_operation_started',
      expect.objectContaining({
        controller: 'TestCrudController',
        action: 'create',
        requestId: 'req-1',
        correlationId: 'corr-1',
        traceId: 'trace-1',
        payload: { name: 'Joao' },
      }),
    );
    expect(logger.log).toHaveBeenNthCalledWith(
      2,
      'crud_operation_succeeded',
      expect.objectContaining({
        controller: 'TestCrudController',
        action: 'create',
        requestId: 'req-1',
        correlationId: 'corr-1',
        traceId: 'trace-1',
        durationMs: expect.any(Number),
      }),
    );
  });

  it('should call logger.error on failure', async () => {
    service.findOne.mockRejectedValue(new Error('boom'));

    await expect(RequestContextStore.run(
      {
        requestId: 'req-2',
        correlationId: 'corr-2',
        traceId: 'trace-2',
      },
      () => controller.findOne('abc'),
    )).rejects.toThrow('boom');

    expect(logger.log).toHaveBeenCalledWith(
      'crud_operation_started',
      expect.objectContaining({
        controller: 'TestCrudController',
        action: 'findOne',
        entityId: 'abc',
      }),
    );
    expect(logger.error).toHaveBeenCalledWith(
      'crud_operation_failed',
      expect.objectContaining({
        controller: 'TestCrudController',
        action: 'findOne',
        entityId: 'abc',
        requestId: 'req-2',
        correlationId: 'corr-2',
        traceId: 'trace-2',
        errorName: 'Error',
        errorMessage: 'boom',
        durationMs: expect.any(Number),
      }),
    );
  });

  it('should mask sensitive fields in sanitizePayload', () => {
    const sanitized = controller.sanitize({
      name: 'Joao',
      password: '123456',
      token: 'abc',
      accessToken: 'access',
      nested: {
        authorization: 'Bearer x',
        secret: 'top-secret',
        keep: 'ok',
      },
      list: [{ refreshToken: 'r1', value: 'visible' }],
    });

    expect(sanitized).toEqual({
      name: 'Joao',
      password: '[REDACTED]',
      token: '[REDACTED]',
      accessToken: '[REDACTED]',
      nested: {
        authorization: '[REDACTED]',
        secret: '[REDACTED]',
        keep: 'ok',
      },
      list: [{ refreshToken: '[REDACTED]', value: 'visible' }],
    });
  });
});
