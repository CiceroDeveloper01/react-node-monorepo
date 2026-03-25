import {
  context,
  diag,
  DiagConsoleLogger,
  DiagLogLevel,
  trace,
} from '@opentelemetry/api';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { NestInstrumentation } from '@opentelemetry/instrumentation-nestjs-core';
import { PrismaInstrumentation } from '@prisma/instrumentation';

type LoggerLike = {
  log(message: unknown, meta?: Record<string, unknown>): void;
  error(message: unknown, meta?: Record<string, unknown>): void;
};

let sdk: NodeSDK | null = null;
let started = false;

function isOtelEnabled(): boolean {
  return process.env.OTEL_ENABLED === 'true';
}

function getEndpoint(): string {
  return process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? 'http://localhost:4318';
}

function buildResource() {
  return resourceFromAttributes({
    [SemanticResourceAttributes.SERVICE_NAME]:
      process.env.OTEL_SERVICE_NAME ?? 'nestjs-api',
    [SemanticResourceAttributes.SERVICE_VERSION]:
      process.env.OTEL_SERVICE_VERSION ?? '1.0.0',
    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]:
      process.env.OTEL_DEPLOYMENT_ENVIRONMENT ??
      process.env.NODE_ENV ??
      'development',
  });
}

export function startTracing(logger?: LoggerLike): Promise<void> {
  if (!isOtelEnabled() || started) {
    return Promise.resolve();
  }

  diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.ERROR);

  const endpoint = getEndpoint();
  const resource = buildResource();

  sdk = new NodeSDK({
    resource,
    traceExporter: new OTLPTraceExporter({
      url:
        process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ??
        `${endpoint}/v1/traces`,
    }),
    metricReader: new PeriodicExportingMetricReader({
      exporter: new OTLPMetricExporter({
        url:
          process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ??
          `${endpoint}/v1/metrics`,
      }),
      exportIntervalMillis: Number(
        process.env.OTEL_METRIC_EXPORT_INTERVAL_MS ?? 10000,
      ),
    }),
    instrumentations: [
      getNodeAutoInstrumentations(),
      new NestInstrumentation(),
      new PrismaInstrumentation(),
    ],
  });

  sdk.start();
  started = true;

  logger?.log('tracing_started', {
    endpoint,
    serviceName: process.env.OTEL_SERVICE_NAME ?? 'nestjs-api',
  });

  return Promise.resolve();
}

export async function shutdownTracing(logger?: LoggerLike): Promise<void> {
  if (!sdk || !started) {
    return;
  }

  try {
    await sdk.shutdown();
    logger?.log('tracing_stopped');
  } catch (error) {
    logger?.error('tracing_shutdown_failed', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    sdk = null;
    started = false;
  }
}

export function getActiveTraceContext(): { traceId?: string; spanId?: string } {
  const span = trace.getSpan(context.active());
  const spanContext = span?.spanContext();

  return {
    traceId: spanContext?.traceId,
    spanId: spanContext?.spanId,
  };
}
