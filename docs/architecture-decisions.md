# Architecture Decisions

This document records major engineering decisions that are either explicit in the codebase or strongly inferred from the repository structure.

## ADR-001 Modular Monolith

- Status: Accepted
- Context:
  The platform includes multiple related ERP domains that share authentication, data relationships, caching, and dashboard aggregation. Splitting early into microservices would add operational cost before the domain boundaries are fully mature.
- Decision:
  Implement the main backend as a modular monolith in NestJS, with feature modules and internal clean architecture boundaries.
- Consequences:
  - Simpler local development and deployment today
  - Easier consistency for auth, telemetry, and request handling
  - Shared database remains practical at this stage
  - Future extraction is possible, but not free

## ADR-002 Prisma As Main ORM

- Status: Accepted
- Context:
  The repository contains a fully implemented Prisma schema, migrations, seed logic, and repository implementations across the primary backend.
- Decision:
  Use Prisma as the primary persistence layer for `api-prisma`.
- Consequences:
  - Strong schema-driven workflow and migrations
  - Good fit for typed repository implementations
  - Repository code stays relatively concise
  - Direct Prisma usage still needs discipline to preserve architectural boundaries

## ADR-003 TypeORM As Alternative Path

- Status: In Progress
- Context:
  The monorepo includes `api-typeorm`, but it currently reflects a starter-level NestJS application rather than a second full ERP backend.
- Decision:
  Keep `api-typeorm` as an alternative implementation path while architectural comparison remains useful.
- Consequences:
  - Enables experimentation without destabilizing the primary backend
  - Creates maintenance overhead if left in skeletal form for too long
  - Should either be expanded with intent or retired to reduce ambiguity

## ADR-004 React As Primary Frontend

- Status: Accepted
- Context:
  `web-react` is the only frontend with meaningful ERP functionality, route structure, auth flow, React Query hooks, and tests.
- Decision:
  Treat React + Vite as the primary frontend for the platform.
- Consequences:
  - Clear default path for contributors
  - Faster iteration for CRUD-heavy interfaces
  - `web-next` can remain experimental without blocking the main product path

## ADR-005 Observability-First Approach

- Status: Accepted
- Context:
  The backend already includes tracing bootstrap, HTTP metrics, structured logging, correlation IDs, and audit logging.
- Decision:
  Build observability into the application layer from the start rather than adding it later as an operational afterthought.
- Consequences:
  - Better debugging and architectural visibility
  - Easier future production hardening
  - More complexity in startup and request flow
  - Requires disciplined configuration across environments

## ADR-006 JWT Plus RBAC

- Status: Accepted
- Context:
  The system needs authenticated access with differentiated capabilities for administrators, suppliers, and customers.
- Decision:
  Use JWT access and refresh tokens with role-based and permission-based authorization.
- Consequences:
  - Flexible enough for both coarse and fine-grained access control
  - Requires token lifecycle management and revocation handling
  - Permission taxonomy must stay curated as modules grow

## ADR-007 Redis Caching

- Status: Accepted
- Context:
  The backend uses cached list queries, dashboard summary refresh, and rate limiting. These are natural fits for a fast external store.
- Decision:
  Use Redis for cache storage and request rate counters, while allowing graceful degradation if Redis is unavailable.
- Consequences:
  - Better performance for repeated reads and dashboards
  - Simpler rate-limiting implementation
  - Requires invalidation discipline
  - Introduces another operational dependency

## ADR-008 Docker Plus Kubernetes

- Status: Accepted
- Context:
  The repository already contains a multi-stage Dockerfile, compose files, and Kubernetes base and overlay manifests.
- Decision:
  Support containerized development and deployment through Docker locally and Kubernetes overlays for environment-specific rollout.
- Consequences:
  - Clear path from local development to clustered deployment
  - Easier environment modeling for `dev`, `homolog`, and `prod`
  - Current manifests still need stronger secret and release management before broader production use
