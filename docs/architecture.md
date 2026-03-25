# Architecture

## Overview

This repository is structured as a modular ERP monorepo.

The main implementation lives in:

- `api-prisma` for backend workflows and persistence
- `web-react` for the main user interface

Two additional applications exist but are not yet equivalent in maturity:

- `api-typeorm`, likely intended as an alternative backend implementation, is currently a Nest starter-level scaffold
- `web-next`, likely intended as a secondary frontend exploration, is currently minimal and in progress

## Why A Modular ERP

ERP systems accumulate business capabilities that are related, but not identical:

- customers
- suppliers
- catalog and categories
- supplier product relationships
- users and authorization
- payment terms
- dashboard aggregation

Keeping these concerns in one deployable backend is practical at the current stage because:

- modules share data and workflows
- cross-cutting concerns such as auth, cache, audit, and telemetry are easier to centralize
- local development stays simpler
- the code can still be partitioned cleanly enough to split later if needed

This is a modular monolith, not a microservices system.

## Layered Design In `api-prisma`

The primary backend follows a clean architecture style inside each feature module.

### Domain

The domain layer contains:

- entities
- value objects
- business invariants
- behavior that should not depend on frameworks or databases

Examples visible in the codebase:

- `Customer`, `Supplier`, `Product`, `Category`, `SupplierProduct`
- value objects such as CPF, CNPJ, email, website, phone, and birth date

### Application

The application layer contains:

- DTOs for request and response contracts
- service ports and repository ports
- application services that coordinate use cases
- mappers for output shaping
- controllers in `presentation`

This layer is where validation of use-case rules happens, such as:

- verifying category existence before product creation
- checking uniqueness for customer CPF or supplier CNPJ
- validating addresses against ViaCEP before persistence
- issuing and revoking refresh tokens

### Infrastructure

The infrastructure layer contains concrete implementations:

- Prisma repositories
- Prisma service and module wiring
- Redis cache service
- external API adapters such as ViaCEP access
- telemetry bootstrap

### Presentation

The presentation layer is primarily HTTP in this repository:

- NestJS controllers
- guards
- interceptors
- Swagger decorators
- global exception handling

## Simple Request Flow

```text
Controller -> Service -> Domain -> Repository -> Database
```

In practice, the flow often also passes through request context, cache, logging, audit, and telemetry infrastructure.

## Module Structure

The `api-prisma` backend is organized by business module. Representative modules include:

- `auth`
- `users`
- `dashboard`
- `categories`
- `customers`
- `suppliers`
- `supplier-products`
- `products`
- `address-lookup`
- `payment-terms`

Each mature module generally follows this pattern:

```text
module/
|-- application/
|   |-- dto/
|   |-- ports/
|   |-- presentation/
|   |-- service/
|   |-- mappers/
|-- domain/
|   |-- entities/
|   |-- value-objects/   # only where needed
|-- infra/
|   |-- prisma/
|-- <module>.module.ts
```

## Why Prisma And TypeORM Coexist

Prisma is the main ORM used by the working backend.

That is evident from:

- the implemented Prisma schema
- Prisma repositories across the feature modules
- migrations and seed data
- the global `PrismaModule`

TypeORM also exists in the monorepo, but based on the current repository structure it is not yet a second full backend. It is better understood as:

- an alternative direction under evaluation
- a teaching or comparison scaffold
- a possible future branch of architecture work

This coexistence should be read as intentional experimentation, not as evidence that both backends are production-equivalent today.

## Frontend Responsibilities

`web-react` is the main frontend application. Its responsibilities include:

- login and session handling
- role-aware routing
- dashboard visualization
- CRUD interfaces for categories, customers, suppliers, products, supplier products, and users
- frontend form validation
- API access and response unwrapping
- correlation ID propagation for requests

The frontend is not a thin template. It contains reusable CRUD components and feature-level hooks that mirror the backend's module organization.

`web-next` currently appears to be an experimental scaffold rather than an integrated second UI.

## Security Model

The security model in `api-prisma` combines:

- JWT access tokens
- JWT refresh tokens with server-side revocation records
- role checks
- permission checks
- a global auth guard plus permissions guard

Important behaviors currently implemented:

- access tokens and refresh tokens are distinguished by payload type
- refresh tokens are hashed before storage
- inactive users are blocked during authentication flow
- `ADMIN` acts as an authorization override in the permissions guard

## Observability Approach

The codebase takes an observability-first approach for the main backend.

Implemented pieces include:

- OpenTelemetry bootstrap on startup
- tracing interceptor
- OTLP trace export
- OTLP metric export
- structured logging
- request context propagation
- correlation and request IDs
- audit log persistence
- HTTP metrics via OpenTelemetry meter

The wider telemetry platform is documented as external to this repository.

## Cache Strategy

Redis is used for:

- list and summary caching
- rate limit counters
- dashboard summary refresh support

The implementation is defensive:

- caching can be disabled
- Redis availability failures degrade functionality instead of crashing the app
- cache invalidation helpers are used after writes in several services

## External Integrations

The clearest external integration in current code is ViaCEP for address validation and lookup.

Address-related behavior includes:

- explicit lookup endpoint
- validation of customer and supplier addresses against external data

This is a good example of the codebase keeping external service access behind a port boundary.

## Architectural Strengths

- clear module boundaries
- explicit ports and DI tokens
- real domain modeling for important validation rules
- cross-cutting concerns handled centrally
- testable service and repository seams

## Current Inconsistencies

A few items are worth calling out directly:

- route versioning is not fully uniform; some controllers use `/v1/...` while at least dashboard and auth routes do not
- `api-typeorm` and `web-next` are present but not feature-complete
- some repository-level metadata expected in open source projects, such as maintainer identity and release history, is still missing

## Evolution Path

The current design supports incremental evolution.

Most realistic next steps are:

1. keep the modular monolith and improve consistency
2. extract clearer shared contracts and packages where duplication emerges
3. split selected modules into services only when operational pressure justifies it

A future monolith-to-microservices transition is possible because modules already expose service and repository boundaries. That said, such a move is only likely to pay off after:

- domain boundaries stabilize
- deployment automation matures
- observability and security controls are standardized
- integration complexity becomes a real bottleneck
