# API Code Architecture Guide

## 1. What this codebase does

This project is a NestJS + Prisma backend that exposes REST APIs for:
- Categories
- Customers
- Suppliers
- Products
- Supplier Products (catalog relationships)
- Address lookup (ViaCEP integration)

The API follows a modular, clean architecture style with clear boundaries between domain rules, application orchestration, and infrastructure.

## 2. High-level architecture

Each module follows this structure:
- `domain`
  - entities and value objects
  - pure business rules and invariants
- `application`
  - `dto` for input/output contracts
  - `ports` for interfaces (service and repository abstractions)
  - `service` for use-case orchestration
  - `presentation` for controllers
  - `mappers` when output transformation is needed
- `infra/prisma`
  - Prisma repositories that implement repository ports

The root module wires all feature modules in `AppModule`.

## 3. Request lifecycle (how it works)

1. HTTP request reaches a Nest controller in `application/presentation`.
2. DTO validation is executed by the global `ValidationPipe` (`main.ts`):
   - strips unknown properties (`whitelist`)
   - rejects extra properties (`forbidNonWhitelisted`)
   - transforms payloads (`transform`)
3. Controller delegates to an application service through DI (token-based).
4. Service:
   - validates business conditions
   - uses domain entities/value objects
   - calls repositories via ports
   - maps results to output DTOs (directly or via mapper classes)
5. Repository executes Prisma queries and returns domain/read models.
6. Response is serialized as DTO JSON.
7. Unhandled errors pass through the global exception filter.

## 4. Dependency Injection and tokens

The project uses explicit DI tokens (`src/shared/tokens/tokens.ts`) to decouple:
- controllers -> services
- services -> repositories/providers

This keeps module internals replaceable and test-friendly.

## 5. Prisma integration

`PrismaService` (`src/prisma/prisma-service.ts`) extends `PrismaClient` and:
- reads `DATABASE_URL` from env or `.env`
- configures Prisma with `@prisma/adapter-pg`
- connects on module init
- disconnects on module destroy

`PrismaModule` is global, so repositories can inject `PrismaService` directly.

## 6. UML diagrams

### 6.1 Component diagram

```mermaid
flowchart LR
  Client[Client / Frontend]
  Controller[Controllers - application/presentation]
  Service[Services - application/service]
  Mapper[Mappers - application/mappers]
  PortRepo[Repository Ports - application/ports]
  InfraRepo[Prisma Repositories - infra/prisma]
  Prisma[PrismaService]
  DB[(PostgreSQL)]
  Domain[Domain Entities + Value Objects]
  Ext[External APIs (ViaCEP)]

  Client --> Controller
  Controller --> Service
  Service --> Domain
  Service --> Mapper
  Service --> PortRepo
  PortRepo --> InfraRepo
  InfraRepo --> Prisma
  Prisma --> DB
  Service --> Ext
```

### 6.2 Sequence diagram (typical read flow)

```mermaid
sequenceDiagram
  participant C as Client
  participant CT as Controller
  participant S as Service
  participant R as Prisma Repository
  participant P as PrismaService
  participant D as PostgreSQL
  participant M as Output Mapper

  C->>CT: GET /v1/products/:id
  CT->>S: findOne(id)
  S->>R: findById(id)
  R->>P: prisma.product.findUnique(...)
  P->>D: SQL query
  D-->>P: row + relations
  P-->>R: result
  R-->>S: read model
  S->>M: toOutput(read model)
  M-->>S: ProductOutputDto
  S-->>CT: ProductOutputDto
  CT-->>C: 200 JSON
```

## 7. Logging model

### 7.1 Structured logger

`AppLogger` (`src/shared/logging/logger.service.ts`) emits JSON logs with:
- `ts`
- `level`
- `msg`
- `service`
- `env`
- optional metadata

This format is suitable for log collectors (Datadog/OpenShift/ELK).

### 7.2 Request logging interceptor

`RequestLoggingInterceptor` exists (`src/shared/interceptors/request-logging.interceptor.ts`) and provides:
- request id propagation (`x-request-id`)
- method/path/status/duration logs

Current status in code:
- the interceptor is implemented but not globally registered in `main.ts` yet.
- to enable it, register it with `app.useGlobalInterceptors(...)` and provide `AppLogger` in the module graph.

### 7.3 Error logs

Unexpected exceptions are logged as structured JSON in `GlobalExceptionFilter` with:
- request metadata (`requestId`, `method`, `path`)
- service/env
- error details (`name`, `message`, `stack`)

## 8. Exception handling

### 8.1 Global filter

`GlobalExceptionFilter` (`src/shared/errors/global-exception.filter.ts`):
- if exception is `HttpException`: returns its status/response as-is
- otherwise:
  - logs structured `unhandled_exception`
  - returns `500` with `{ statusCode: 500, message: "Internal server error" }`

### 8.2 Application exceptions

Services use explicit Nest exceptions for predictable API behavior:
- `BadRequestException` for business/validation failures
- `NotFoundException` for missing resources

Examples:
- invalid CPF/CNPJ
- duplicate unique values
- foreign reference not found (e.g., category does not exist)

## 9. Swagger and API docs

Swagger is configured in `main.ts` and exposed at:
- `/docs`

It reflects DTO contracts and endpoint metadata from controller decorators.

## 10. Module summary

- `Categories`: CRUD + pagination
- `Customers`: CRUD, CPF validation/normalization, ViaCEP address validation
- `Suppliers`: CRUD, CNPJ validation/normalization, ViaCEP validation, payment terms links
- `Products`: CRUD, category existence validation, nested category output mapping
- `SupplierProducts`: supplier-product catalog with commercial rules
- `AddressLookup`: search addresses by state/city/street via ViaCEP

## 11. How to keep this architecture consistent

When adding a new feature:
1. Create/extend domain entity + value objects first.
2. Define DTO input/output contracts.
3. Define service/repository ports.
4. Implement service use case orchestration.
5. Implement Prisma repository.
6. Add mapper if output shape differs from persistence model.
7. Wire module providers with DI tokens.
8. Add unit + e2e tests.
9. Update Swagger and docs.

## 12. Document generation notes

This file is the source of the architecture documentation.
Generated PDF target:
- `docs/code-architecture.pdf`
