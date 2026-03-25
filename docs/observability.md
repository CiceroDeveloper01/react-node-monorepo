# Observability

## Overview

`api-prisma` includes real observability instrumentation in the application itself.

The broader observability platform is documented in code comments and existing backend docs as external to this repository. In other words:

- this repo contains instrumentation
- this repo does not currently contain the full telemetry stack

## OpenTelemetry Usage

The backend starts OpenTelemetry during application bootstrap when `OTEL_ENABLED=true`.

Instrumentation includes:

- Node auto-instrumentation
- NestJS instrumentation
- Prisma instrumentation
- custom tracing interceptor for controller execution

## Tracing Bootstrap

Tracing is started before Nest application creation.

Current bootstrap behavior includes:

- resource metadata for service name, version, and deployment environment
- OTLP trace exporter
- OTLP metrics exporter
- periodic metric reader

The main environment variables are:

- `OTEL_ENABLED`
- `OTEL_SERVICE_NAME`
- `OTEL_SERVICE_VERSION`
- `OTEL_DEPLOYMENT_ENVIRONMENT`
- `OTEL_EXPORTER_OTLP_ENDPOINT`
- `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`
- `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT`

## Tracing Interceptor

The tracing interceptor adds application-level spans around HTTP handling.

It records attributes such as:

- HTTP method
- normalized route
- Nest controller name
- Nest handler name

On failure, it records exceptions and marks the span as error.

## Logging

The application uses a structured logger rather than ad hoc console output.

Logging is integrated with:

- normal request lifecycle events
- CRUD controller operations
- rate limit warnings
- Redis connection and cache failures
- dashboard cache refresh jobs
- global exception handling

This is particularly useful for ERP workflows where traceability matters as much as raw uptime.

## Metrics

Metrics are present in the current code.

The HTTP metrics interceptor records:

- request count
- request duration histogram

Attributes include:

- HTTP method
- route
- status code
- endpoint label

## Request Flow Visibility

The observability path through a typical request looks like this:

1. request IDs and correlation IDs are established by middleware
2. auth and permissions are evaluated
3. tracing interceptor creates a span
4. request logging captures method, path, status, and duration
5. HTTP metrics are recorded
6. response envelope includes correlation ID
7. audit interceptor writes a database record after successful completion

## Correlation IDs

Correlation IDs are first-class in the current design.

They are:

- accepted from incoming headers when present
- generated when absent
- exposed back in response headers
- included in response envelopes
- stored in audit logs

The React frontend also sends `x-correlation-id`, which closes the loop between browser requests and backend traces.

## Error Visibility

Unexpected server errors pass through the global exception filter, which logs structured metadata before returning a sanitized `500` response.

That improves operational clarity without leaking excessive internal detail to clients.

## What Is Not In This Repository

The current repository does not include a full local observability stack for:

- Grafana
- Tempo
- Prometheus
- Loki
- OpenTelemetry Collector

Those components are documented as living in another repository.

## Current Gaps

- no repository-level dashboards are versioned here
- alerting rules are not documented here
- health and SLO documentation is not yet present
- frontend observability beyond correlation ID propagation is limited
