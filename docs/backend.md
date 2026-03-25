# Backend

## Primary Backend

The primary backend is `api-prisma`.

It is a NestJS application organized by business module and backed by Prisma, PostgreSQL, Redis, and OpenTelemetry.

`api-typeorm` exists in the monorepo, but based on its current code it should be considered an alternative scaffold rather than a parallel implementation.

## NestJS Module Pattern

Each mature feature module in `api-prisma` follows the same general pattern:

- module definition wires providers and controllers
- controllers live under `application/presentation`
- services live under `application/service`
- repository and service contracts live under `application/ports`
- Prisma implementations live under `infra/prisma`
- domain entities live under `domain/entities`

This structure keeps wiring explicit and reduces hidden dependencies between business modules.

## DTOs

DTOs are heavily used for:

- request validation
- API documentation
- output shaping
- pagination contracts

The app uses a global `ValidationPipe` with:

- `whitelist: true`
- `forbidNonWhitelisted: true`
- `transform: true`

That means request payloads are not just typed; they are actively constrained at the framework boundary.

## Services

Application services orchestrate use cases rather than acting as thin pass-through wrappers.

Examples in code include logic for:

- entity creation and rehydration
- uniqueness checks
- foreign key existence checks
- address validation against ViaCEP
- cache lookup and invalidation
- dashboard summary refresh
- refresh token lifecycle

This is one of the stronger parts of the backend design.

## Ports And Interfaces

The backend uses ports to decouple:

- controllers from services
- services from repositories
- services from integrations such as cache and ViaCEP

DI tokens under `src/shared/tokens/tokens.ts` provide the concrete binding layer.

This makes the architecture:

- easier to test
- easier to refactor
- less dependent on Nest's class-to-class wiring defaults

## Repositories And Prisma

Prisma repositories implement the repository ports with explicit read model mapping.

Typical repository responsibilities include:

- translating paged queries into Prisma filters
- selecting relation fields needed by the application layer
- mapping Prisma rows into domain-friendly read models

The repository layer is not purely generic. It is intentionally module-aware, which is usually the right trade-off for business software.

## Auth Flow

The auth flow currently works like this:

1. `POST /auth/login` validates the user by email and password
2. the backend issues an access token and a refresh token
3. the refresh token is hashed and stored server-side
4. authenticated requests use bearer access tokens
5. `POST /auth/refresh` verifies the refresh token, revokes the previous token record, and issues a new pair
6. `POST /auth/logout` revokes the refresh token record

Important implementation details:

- token payloads distinguish `access` from `refresh`
- inactive users are rejected
- refresh token revocation is persisted

## Guards And Decorators

The backend uses:

- a JWT auth guard
- a permissions guard
- custom decorators for `@Public()`, `@Roles()`, and `@Permissions()`

Global guard registration means most routes are protected by default.

Authorization behavior today:

- unauthenticated public access must be explicitly marked
- `ADMIN` role bypasses narrower role and permission checks
- permissions can be combined with role requirements

## Interceptors

Global interceptors currently include:

- tracing interceptor
- HTTP metrics interceptor
- request logging interceptor
- response envelope interceptor
- audit interceptor

This gives every request a predictable set of cross-cutting behavior.

## Response Envelope

Successful responses are wrapped in a standard envelope:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "correlationId": "string-or-null",
  "timestamp": "ISO-8601"
}
```

The React frontend is already designed to unwrap this format.

## Pagination

Pagination is standardized through shared DTOs:

- `PageOptionsDto`
- `PageMetaDto`
- `PagedResponseDto`

Typical query parameters include:

- `page`
- `limit`
- `search`
- `sortBy`
- `sortDir`

The actual allowed `sortBy` values are module-specific and normalized in services.

## Request Context

The backend attaches request-scoped metadata using middleware and a request context store.

Current context fields include:

- request ID
- correlation ID
- method
- path
- user ID when available

This context is later used by:

- logging
- response envelopes
- audit logging
- tracing support

## Rate Limiting

Rate limiting is implemented as a global guard backed by Redis counters.

Policies are separated for:

- login attempts
- admin users
- authenticated non-admin users
- anonymous users

The limits are environment-configured and enforced per time window.

## Cache

Redis is also used for application cache.

Current uses visible in code:

- cached paginated list responses
- dashboard summary cache
- cache refresh scheduling for the dashboard

The cache layer is resilient by design:

- it can be disabled
- Redis connection errors do not crash the app
- cache failures degrade to cache misses

## Audit

An audit interceptor writes records to the `AuditLog` table after successful HTTP actions.

Recorded fields include:

- user ID when known
- action
- entity
- entity ID when inferable
- HTTP method
- endpoint
- IP
- correlation ID

This is not yet a full audit subsystem, but it is already a meaningful trace of application activity.

## Observability

The backend includes:

- OpenTelemetry bootstrap
- tracing spans around controller execution
- metrics for HTTP request count and duration
- structured JSON logging
- error logging through the global exception filter

See [docs/observability.md](/home/cicero/react-node-monorepo/apps/docs/observability.md) for more detail.

## Known Gaps And Inconsistencies

- Route versioning is inconsistent across modules.
- `api-typeorm` does not yet reflect the architecture described above.
- The repository does not yet document a health endpoint, and one was not clearly identified in the current code.
- Some operational concerns, such as secret rotation and CI security checks, are not yet formalized at the repository level.
