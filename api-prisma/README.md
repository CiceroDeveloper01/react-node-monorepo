# API Prisma

Backend NestJS da aplicacao, com Prisma, PostgreSQL, Redis e exportacao de telemetria via OTLP.

## Setup

```bash
pnpm install
```

## Rodando a API

```bash
pnpm start:dev
```

Build de producao:

```bash
pnpm build
pnpm start:prod
```

## Redis local

A API ainda usa Redis para cache e rate limit.

Subir:

```bash
pnpm cache:up
```

Parar:

```bash
pnpm cache:down
```

Logs:

```bash
pnpm cache:logs
```

## Observability

A infraestrutura de observabilidade nao fica mais neste repositorio.

A stack agora pertence ao repositorio externo `observability-platform`.

Esta API apenas exporta telemetria via OTLP.

Variaveis principais:

```env
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://localhost:4318/v1/traces
OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:4318/v1/metrics
```

Fluxo recomendado:

1. Suba a plataforma `observability-platform`.
2. Rode a API.
3. Gere trafego na aplicacao.
4. Consulte logs, metricas e traces no Grafana da plataforma externa.

## Limpeza da stack antiga

Se voce ainda tiver a stack antiga criada localmente, derrube com:

```bash
docker compose -f docker-compose.redis.yml -f docker-compose.observability.yml down -v
```

O parametro `-v` remove os volumes persistidos da stack antiga.

Observacao:
- esse comando e legado e pressupoe que voce ainda tenha o arquivo `docker-compose.observability.yml` do checkout anterior
- depois da limpeza, a infraestrutura de observabilidade deve ser gerenciada pelo repositorio `observability-platform`

## Testes

```bash
pnpm test
pnpm test:e2e
```
