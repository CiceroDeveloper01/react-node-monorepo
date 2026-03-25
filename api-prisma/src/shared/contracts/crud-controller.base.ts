import { AppLogger } from '../logging/logger.service';
import { RequestContextStore } from '../request-context/request-context.store';

type RequestHeaders = Record<string, string | string[] | undefined>;

type RequestLike = {
  headers?: RequestHeaders;
  method?: string;
  url?: string;
  originalUrl?: string;
  user?: {
    id?: string;
  };
};

export type { RequestLike };

type ExecuteWithLoggingParams<TResult> = {
  action: string;
  entityId?: string;
  payload?: unknown;
  query?: unknown;
  request?: RequestLike;
  execute: () => Promise<TResult>;
};

type CrudServiceLike<TCreate, TUpdate, TQuery, TOutput, TPaged> = {
  create(dto: TCreate): Promise<TOutput>;
  findAll(query: TQuery): Promise<TPaged>;
  findOne(id: string): Promise<TOutput>;
  update(id: string, dto: TUpdate): Promise<TOutput>;
  remove(id: string): Promise<TOutput>;
};

export abstract class CrudControllerBase<
  TCreate,
  TUpdate,
  TQuery,
  TOutput,
  TPaged = any,
> {
  protected constructor(
    protected readonly service: CrudServiceLike<
      TCreate,
      TUpdate,
      TQuery,
      TOutput,
      TPaged
    >,
    protected readonly logger: AppLogger,
  ) {}

  protected getControllerName(): string {
    return this.constructor.name;
  }

  protected sanitizePayload(value: unknown): unknown {
    if (value === null || value === undefined) return value;
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value))
      return value.map((item) => this.sanitizePayload(item));
    if (typeof value !== 'object') return value;

    const hiddenKeys = new Set([
      'password',
      'token',
      'accessToken',
      'refreshToken',
      'authorization',
      'secret',
    ]);

    return Object.entries(value as Record<string, unknown>).reduce<
      Record<string, unknown>
    >((acc, [key, currentValue]) => {
      acc[key] = hiddenKeys.has(key)
        ? '[REDACTED]'
        : this.sanitizePayload(currentValue);
      return acc;
    }, {});
  }

  protected async executeWithLogging<TResult>({
    action,
    entityId,
    payload,
    query,
    request,
    execute,
  }: ExecuteWithLoggingParams<TResult>): Promise<TResult> {
    const startedAt = Date.now();
    const currentContext = RequestContextStore.get();
    const headers = request?.headers ?? {};
    const requestId =
      this.getHeaderValue(headers, 'x-request-id') ??
      currentContext?.requestId ??
      'n/a';
    const correlationId =
      this.getHeaderValue(headers, 'x-correlation-id') ??
      currentContext?.correlationId ??
      requestId;
    const traceId =
      this.getHeaderValue(headers, 'x-trace-id') ??
      currentContext?.traceId ??
      'n/a';
    const userId = request?.user?.id ?? currentContext?.userId ?? 'n/a';

    const baseMeta = {
      controller: this.getControllerName(),
      action,
      entityId,
      payload:
        payload !== undefined ? this.sanitizePayload(payload) : undefined,
      query: query !== undefined ? this.sanitizePayload(query) : undefined,
      durationMs: 0,
      correlationId,
      requestId,
      traceId,
      userId,
    };

    this.logger.log('crud_operation_started', baseMeta);

    try {
      const result = await execute();
      this.logger.log('crud_operation_succeeded', {
        ...baseMeta,
        durationMs: Date.now() - startedAt,
      });
      return result;
    } catch (error) {
      this.logger.error('crud_operation_failed', {
        ...baseMeta,
        durationMs: Date.now() - startedAt,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  private getHeaderValue(
    headers: RequestHeaders,
    key: string,
  ): string | undefined {
    const value = headers[key];
    if (Array.isArray(value)) return value[0];
    return value?.toString();
  }

  create(dto: TCreate, request?: RequestLike): Promise<TOutput> {
    return this.executeWithLogging({
      action: 'create',
      payload: dto,
      request,
      execute: () => this.service.create(dto),
    });
  }

  findAll(query: TQuery, request?: RequestLike): Promise<TPaged> {
    return this.executeWithLogging({
      action: 'findAll',
      query,
      request,
      execute: () => this.service.findAll(query),
    });
  }

  findOne(id: string, request?: RequestLike): Promise<TOutput> {
    return this.executeWithLogging({
      action: 'findOne',
      entityId: id,
      request,
      execute: () => this.service.findOne(id),
    });
  }

  update(id: string, dto: TUpdate, request?: RequestLike): Promise<TOutput> {
    return this.executeWithLogging({
      action: 'update',
      entityId: id,
      payload: dto,
      request,
      execute: () => this.service.update(id, dto),
    });
  }

  remove(id: string, request?: RequestLike): Promise<TOutput> {
    return this.executeWithLogging({
      action: 'remove',
      entityId: id,
      request,
      execute: () => this.service.remove(id),
    });
  }
}
