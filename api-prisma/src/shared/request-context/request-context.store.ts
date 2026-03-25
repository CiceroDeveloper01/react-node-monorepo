import { AsyncLocalStorage } from 'async_hooks';

export type RequestContextData = {
  requestId?: string;
  correlationId?: string;
  traceId?: string;
  spanId?: string;
  userId?: string;
  method?: string;
  path?: string;
};

const storage = new AsyncLocalStorage<RequestContextData>();

export class RequestContextStore {
  static run<T>(context: RequestContextData, callback: () => T): T {
    return storage.run(context, callback);
  }

  static get(): RequestContextData | undefined {
    return storage.getStore();
  }

  static set(values: RequestContextData): void {
    const current = storage.getStore();
    if (!current) {
      return;
    }

    Object.assign(current, values);
  }
}
