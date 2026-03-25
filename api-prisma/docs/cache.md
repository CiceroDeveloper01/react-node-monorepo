# Cache com Redis

## Objetivo

O Redis e usado como camada de cache da aplicacao, sem acoplamento ao Prisma.
O Prisma continua sendo a fonte de verdade do banco.

Fluxo inicial aplicado no `GET /dashboard/summary`:

1. `GET /dashboard/summary` tenta buscar no Redis
2. se houver cache, retorna imediatamente
3. se nao houver, consulta Prisma
4. salva o resultado no Redis com TTL de 10 minutos
5. retorna a resposta

Tambem existe refresh automatico a cada 10 minutos usando `@nestjs/schedule`.

As listagens de `categories`, `customers`, `suppliers` e `products` usam cache sob demanda:

1. tenta buscar no Redis por uma chave derivada dos query params
2. se houver cache, retorna imediatamente
3. se nao houver, consulta a fonte real
4. grava o resultado com TTL
5. retorna a resposta

Invalida o cache do dashboard quando ocorre `create`, `update` ou `delete` em:

- category
- customer
- supplier
- product

## Arquitetura

- `shared/cache/cache-service.port.ts`: contrato da camada de cache
- `shared/cache/redis-cache.service.ts`: implementacao Redis
- `shared/cache/cache.module.ts`: modulo global de cache reutilizavel
- `shared/cache/cache-key.factory.ts`: geracao deterministica de chaves por query
- `shared/cache/cache.utils.ts`: helpers de invalidacao
- `modules/dashboard/application/service/dashboard.service.ts`: fluxo de cache do dashboard
- `modules/dashboard/application/service/dashboard-cache-refresh.service.ts`: job de refresh automatico

Essa base fica preparada para reaproveitamento futuro em:

- rate limit
- queue
- outros caches de leitura

## Variaveis de ambiente

- `CACHE_ENABLED=true`
- `REDIS_URL=redis://127.0.0.1:6379/0`

Opcionalmente:

- `REDIS_HOST=127.0.0.1`
- `REDIS_PORT=6379`
- `REDIS_PASSWORD=`
- `REDIS_DB=0`
- `REDIS_CACHE_TTL_SECONDS=600`
- `REDIS_CACHE_REFRESH_INTERVAL_MS=600000`
- `DASHBOARD_CACHE_TTL_SECONDS=600`
- `DASHBOARD_SUMMARY_CACHE_TTL_SECONDS=600`

Observacao:
- `REDIS_CACHE_TTL_SECONDS` funciona como default global de cache
- `DASHBOARD_CACHE_TTL_SECONDS` permite override de TTL apenas para o dashboard
- `DASHBOARD_SUMMARY_CACHE_TTL_SECONDS` pode sobrescrever apenas o dashboard, se voce quiser tratar esse caso diferente no futuro

Chaves principais:

- `dashboard:summary`
- `categories:list:...`
- `customers:list:...`
- `suppliers:list:...`
- `products:list:...`

## Subir Redis local com Docker Compose

```bash
pnpm cache:up
```

Parar:

```bash
pnpm cache:down
```

A mesma stack sobe tambem:

- Portainer: `http://localhost:9000`

## Alternativa nativa no Linux

Ubuntu/Debian:

```bash
sudo apt update
sudo apt install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
redis-cli ping
```

Resposta esperada:

```bash
PONG
```

## Como testar localmente

1. Suba o Redis
2. Configure:

```bash
export CACHE_ENABLED=true
export REDIS_URL=redis://127.0.0.1:6379/0
export REDIS_CACHE_TTL_SECONDS=600
export REDIS_CACHE_REFRESH_INTERVAL_MS=600000
```

3. Inicie a API
4. Chame duas vezes:

```bash
curl http://localhost:3000/dashboard/summary
curl http://localhost:3000/dashboard/summary
```

## Como validar se o cache esta funcionando

Verifique no Redis:

```bash
redis-cli keys "dashboard:*"
redis-cli get dashboard:summary
redis-cli ttl dashboard:summary
```

Indicadores esperados:

- primeira chamada: cache miss
- segunda chamada: cache hit
- TTL positivo no Redis
- a cada 10 minutos o job regrava a mesma chave
- listagens usam chaves com query params ordenados alfabeticamente, por exemplo:
  `products:list:categoryId=...:limit=10:page=1`

Tambem ha logs:

- `dashboard_summary_cache_hit`
- `dashboard_summary_cache_miss`
- `dashboard_summary_cache_refreshed`
- `dashboard_cache_refresh_job_succeeded`

Para validar invalidacao por prefixo das listas:

```bash
redis-cli keys "categories:list:*"
redis-cli keys "customers:list:*"
redis-cli keys "suppliers:list:*"
redis-cli keys "products:list:*"
```

Depois execute `create`, `update` ou `delete` na entidade correspondente e confira que as chaves daquele prefixo foram removidas.

## TTL e invalidacao

- TTL inicial do dashboard: `600` segundos
- TTL inicial das listas: `600` segundos
- pode ser ajustado por `REDIS_CACHE_TTL_SECONDS`
- invalidacao e feita explicitamente nos services de escrita
- invalidacao das listas usa remocao por prefixo com `SCAN`
- refresh automatico padrao: `600000ms`
- pode ser ajustado por `REDIS_CACHE_REFRESH_INTERVAL_MS`

Essa abordagem evita:

- cache stale por tempo excessivo
- acoplamento indevido ao Prisma
- dependencia de magia automatica inexistente

## Proximos passos

- expandir cache para consultas de leitura com alto volume
- criar naming convention de keys por modulo
- criar invalidacao por tag/namespace, se passar a fazer sentido
- reaproveitar o mesmo Redis para rate limit e queue, sem misturar responsabilidades com Prisma
