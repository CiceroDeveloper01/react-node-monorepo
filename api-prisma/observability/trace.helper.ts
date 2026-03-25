// observability/trace.helper.ts
import { SpanStatusCode, trace } from '@opentelemetry/api';

export async function runWithSpan<T>(
  tracerName: string,
  spanName: string,
  fn: () => Promise<T>,
  attributes?: Record<string, string | number | boolean>,
): Promise<T> {
  const tracer = trace.getTracer(tracerName);

  return tracer.startActiveSpan(spanName, async (span) => {
    try {
      if (attributes) {
        for (const [key, value] of Object.entries(attributes)) {
          span.setAttribute(key, value);
        }
      }

      const result = await fn();
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error) {
      if (error instanceof Error) {
        span.recordException(error);
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error.message,
        });
      } else {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: 'Unknown error',
        });
      }

      throw error;
    } finally {
      span.end();
    }
  });
}
