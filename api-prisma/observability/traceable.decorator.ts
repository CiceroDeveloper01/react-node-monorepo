import { runWithSpan } from './trace.helper';

type TraceableOptions = {
  tracerName?: string;
  include?: string[];
  exclude?: string[];
};

function copyMetadata(source: object, target: object): void {
  for (const metadataKey of Reflect.getMetadataKeys(source)) {
    const metadataValue = Reflect.getMetadata(metadataKey, source) as unknown;
    Reflect.defineMetadata(metadataKey, metadataValue, target);
  }
}

export function Traceable(options?: TraceableOptions): ClassDecorator {
  return function (target: object) {
    const traceableTarget = target as {
      name: string;
      prototype: Record<string, unknown>;
    };
    const prototype = traceableTarget.prototype;
    const className = traceableTarget.name;
    const tracerName = options?.tracerName ?? className;

    const methodNames = Object.getOwnPropertyNames(prototype).filter(
      (methodName) => {
        if (methodName === 'constructor') {
          return false;
        }

        const descriptor = Object.getOwnPropertyDescriptor(
          prototype,
          methodName,
        );
        if (!descriptor || typeof descriptor.value !== 'function') {
          return false;
        }

        if (options?.include?.length && !options.include.includes(methodName)) {
          return false;
        }

        if (options?.exclude?.includes(methodName)) {
          return false;
        }

        return true;
      },
    );

    for (const methodName of methodNames) {
      const originalMethod = prototype[methodName] as (
        ...args: unknown[]
      ) => unknown;

      const wrappedMethod = async function (
        this: unknown,
        ...args: unknown[]
      ): Promise<unknown> {
        return runWithSpan(
          tracerName,
          `${className}.${methodName}`,
          async () => {
            const result: unknown = originalMethod.apply(this, args);
            return await Promise.resolve(result);
          },
          {
            'code.namespace': className,
            'code.function': methodName,
          },
        );
      };

      copyMetadata(originalMethod, wrappedMethod);
      prototype[methodName] = wrappedMethod;
    }
  };
}
