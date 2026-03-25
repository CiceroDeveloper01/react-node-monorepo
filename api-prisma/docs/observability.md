# Observability

A infraestrutura de observabilidade nao fica mais neste repositorio.

O stack de `Grafana`, `Prometheus`, `Tempo`, `Loki` e `OpenTelemetry Collector` agora deve ser consumido a partir do repositorio externo `observability-platform`.

Esta API mantem apenas:

- instrumentacao OpenTelemetry
- exportacao OTLP de traces e metricas
- logs estruturados da aplicacao

Variaveis principais:

```env
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://localhost:4318/v1/traces
OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:4318/v1/metrics
```

Fluxo recomendado:

1. Suba a `observability-platform`.
2. Inicie a API.
3. Gere trafego na aplicacao.
4. Consulte traces, metricas e logs na plataforma externa.
