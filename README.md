# ERP Monorepo Platform

An open source ERP foundation built as a TypeScript monorepo, centered on a modular NestJS backend and a React frontend for CRUD-heavy business workflows.

## What This Project Is

This repository packages a real ERP-style platform that is still evolving.

It is best understood as:

- a modular ERP reference implementation
- a learning vehicle for backend and frontend architecture
- a reusable foundation for inventory, supplier, customer, and access-control workflows

The primary implementation today is `api-prisma` plus `web-react`.

The other applications are intentionally documented with their current maturity:

- `api-typeorm`: alternative backend skeleton, likely intended for architectural comparison and experimentation
- `web-next`: experimental frontend scaffold, in progress

## Key Features

- Authentication with JWT access and refresh tokens
- RBAC with roles and fine-grained permissions
- ERP modules for customers, suppliers, products, categories, supplier products, users, payment terms, and dashboard data
- Address lookup integration backed by ViaCEP
- Redis-backed caching and rate limiting
- Structured logging, tracing, and HTTP metrics with OpenTelemetry
- Swagger API documentation
- Docker-based local backend workflow
- Kubernetes manifests with environment overlays for `dev`, `homolog`, and `prod`

## Architecture Summary

This monorepo is organized around a modular monolith approach.

The main backend (`api-prisma`) follows a clean, layered structure inside each business module:

`Controller -> Service -> Domain -> Repository -> Database`

That gives the codebase a few practical benefits:

- business rules stay separated from persistence concerns
- repository and service contracts are testable through explicit ports
- Prisma is the main persistence implementation without hard-coupling the entire application to one ORM shape
- cross-cutting concerns such as request context, audit, rate limit, and telemetry remain centralized

The main frontend (`web-react`) is feature-oriented and organized around route-level pages, shared UI primitives, typed service contracts, and React Query data access.

## Tech Stack

### Backend

- NestJS
- Prisma
- PostgreSQL
- Redis
- JWT / Passport
- Swagger
- OpenTelemetry
- Jest / Supertest / Newman

### Frontend

- React 19
- Vite
- TypeScript
- React Router
- React Query
- React Hook Form
- Zod
- Tailwind CSS
- Vitest / Testing Library

### DevOps and Operations

- PNPM workspaces
- Docker / Docker Compose
- Kubernetes + Kustomize overlays
- OTLP exporters for traces and metrics

## Monorepo Structure

```text
apps/
|-- api-prisma/        # Primary backend: NestJS + Prisma + PostgreSQL + Redis + JWT + OTEL
|-- api-typeorm/       # Alternative backend scaffold, currently minimal
|-- web-react/         # Primary frontend: React + Vite + TypeScript
|-- web-next/          # Experimental Next.js frontend scaffold
|-- docs/              # Repository-level architecture and engineering documentation
|-- README.md
|-- CONTRIBUTING.md
|-- CODE_OF_CONDUCT.md
|-- SECURITY.md
|-- CHANGELOG.md
|-- LICENSE
```

## Getting Started

### 1. Install dependencies

From the workspace root:

```bash
pnpm install
```

### 2. Configure the backend environment

The main backend expects environment variables in `api-prisma/.env`.

There is an example file in `api-prisma/.env.example`. The backend will not start correctly without values for:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_ACCESS_TOKEN_EXPIRES`
- `JWT_REFRESH_TOKEN_EXPIRES`
- `CORS_ALLOWED_ORIGINS`
- rate limit variables such as `RATE_LIMIT_WINDOW_SECONDS`

For local frontend integration, `CORS_ALLOWED_ORIGINS` should include `http://localhost:5173`.

### 3. Configure the frontend environment

The React frontend reads `VITE_API_BASE_URL` from `web-react/.env`.

Current local value:

```env
VITE_API_BASE_URL=http://localhost:3001
```

### 4. Start Redis if you want cache and rate limiting enabled

```bash
pnpm --filter api-prisma cache:up
```

The backend can also run with `CACHE_ENABLED=false`, which is the default in the example env file.

### 5. Run the primary backend

From the workspace root:

```bash
pnpm dev:api:prisma
```

Swagger is exposed at:

```text
http://localhost:3001/docs
```

### 6. Run the primary frontend

From the workspace root:

```bash
pnpm dev:web:react
```

Vite typically serves the app at:

```text
http://localhost:5173
```

### 7. Optional alternative apps

```bash
pnpm dev:api:typeorm
pnpm dev:web:next
```

These apps are present in the monorepo, but based on the current code they should be treated as exploratory rather than feature-complete.

## Running Backend

Primary backend:

```bash
pnpm --filter api-prisma start:dev
```

With observability enabled:

```bash
pnpm --filter api-prisma start:dev:observability
```

Production build:

```bash
pnpm --filter api-prisma build
pnpm --filter api-prisma start:prod
```

## Running Frontend

Primary frontend:

```bash
pnpm --filter web-react dev
```

Production build:

```bash
pnpm --filter web-react build
pnpm --filter web-react preview
```

## Environment Notes

- `api-prisma` is the only application with a fully developed environment model.
- `web-react` defaults to `http://localhost:3000` in code, but the checked-in env file points to `http://localhost:3001`. For this repository, `3001` is the correct local API port.
- The Prisma backend uses PostgreSQL with the `Business` and `Security` schemas.
- Redis is used for cache and rate limiting when enabled.
- OpenTelemetry export is optional and controlled by `OTEL_ENABLED`.

## Testing Overview

Backend test surface in `api-prisma` currently includes:

- unit tests for domain entities, value objects, mappers, filters, repositories, and services
- e2e tests for categories, customers, suppliers, supplier products, products, users, and address lookup
- a Postman/Newman collection for API integration reporting

Frontend test surface in `web-react` currently includes:

- page-level tests for categories, customers, dashboard, products, suppliers, and supplier products
- component tests for dialogs and address lookup behavior

Run the main test suites:

```bash
pnpm --filter api-prisma test
pnpm --filter api-prisma test:e2e
pnpm --filter web-react test
```

More detail is in [docs/testing.md](/home/cicero/react-node-monorepo/apps/docs/testing.md).

## Observability Overview

The repository keeps application-side instrumentation inside `api-prisma`, while the broader telemetry stack is expected to live outside this repo.

Current backend observability includes:

- OpenTelemetry bootstrap
- OTLP trace export
- OTLP metric export
- tracing interceptor
- structured application logs
- request correlation IDs
- HTTP metrics
- audit logging persisted to the database

More detail is in [docs/observability.md](/home/cicero/react-node-monorepo/apps/docs/observability.md).

## Deployment Overview

The backend ships with:

- a Dockerfile with development and runner stages
- `docker-compose.yml` for local API container workflow
- `docker-compose.redis.yml` for local Redis
- Kubernetes manifests under `api-prisma/k8s`
- overlays for `dev`, `homolog`, and `prod`

More detail is in [docs/deployment.md](/home/cicero/react-node-monorepo/apps/docs/deployment.md).

## Roadmap

The current roadmap balances what is already implemented with what is still clearly unfinished.

- Expand `api-typeorm` beyond starter state or remove it if it no longer supports a real roadmap
- Decide whether `web-next` becomes a serious second frontend or remains a playground
- Standardize API route versioning and naming across all modules
- Improve release and contribution workflows at the workspace level
- Add CI, dependency policy, and release automation

See [docs/roadmap.md](/home/cicero/react-node-monorepo/apps/docs/roadmap.md) for a fuller view.

## Contributing

Contributions are welcome, especially around documentation, architecture consistency, tests, and developer experience.

Start with [CONTRIBUTING.md](/home/cicero/react-node-monorepo/apps/CONTRIBUTING.md).

## License

This repository is licensed under the MIT License. See [LICENSE](/home/cicero/react-node-monorepo/apps/LICENSE).

## Author

Repository author metadata is not declared in the current workspace manifests.

For public release, this section should be updated with the maintainer's name, GitHub profile, and professional links. Until then, this project is best presented as a personal or portfolio monorepo maintained by the repository owner.
# react-node-monorepo
