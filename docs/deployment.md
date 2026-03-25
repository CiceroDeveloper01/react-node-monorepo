# Deployment

## Overview

The deployment story in this repository is backend-first.

`api-prisma` contains the meaningful operational assets today:

- Dockerfile
- Docker Compose files
- Kubernetes base manifests
- Kubernetes overlays for `dev`, `homolog`, and `prod`

Frontend deployment is likely intended, but no equivalent mature deployment setup was clearly present for `web-react` or `web-next`.

## Docker Usage

`api-prisma/Dockerfile` is a multi-stage build with:

- `base`
- `deps`
- `build`
- `development`
- `production-deps`
- `runner`

This supports both development and slimmer production images.

Operationally relevant details:

- Node 22 base image
- PNPM enabled through Corepack
- non-root runtime user in the runner stage
- logs directory created in the container

## Docker Compose

### API Compose

`api-prisma/docker-compose.yml` runs the backend container with:

- env file support
- bind-mounted source for local development
- port mapping to `3001`
- restart policy

This is aimed at local containerized development rather than a complete production stack.

### Redis Compose

`api-prisma/docker-compose.redis.yml` runs:

- Redis
- Portainer

Redis is the important application dependency. Portainer appears to be included for local container management convenience.

## Redis Container

Redis is used by the backend for:

- cache entries
- rate limiting counters

The Redis compose file enables append-only persistence and exposes `6379`.

## Kubernetes Base And Overlays

The backend ships with:

- base deployment
- base service
- overlays for `dev`, `homolog`, and `prod`

The overlays adjust:

- namespace
- image source
- app environment variables
- replica count
- image pull policy

This is a reasonable starting point for environment-specific rollout.

## Environments

The current environment model is explicit:

- `dev`
- `homolog`
- `prod`

Observed differences include:

- `APP_ENV`
- `NODE_ENV`
- `OTEL_ENABLED`
- replica count

That said, the overlay secrets still use inline literals and placeholder credentials, which is suitable for examples but not for serious production operations.

## Environment Variables Strategy

Environment values are split between:

- config maps for non-secret app config
- secrets for database and JWT values

This is directionally correct.

However, for serious production use the next step should be integration with an actual secret manager or sealed secret workflow rather than leaving literals in versioned manifests.

## Production Readiness Notes

The repository demonstrates good deployment intent, but a few things are still clearly unfinished:

- no CI/CD pipeline is documented here
- no image tagging or release strategy is documented here
- no database migration rollout process is documented here
- frontend hosting strategy is not formalized
- Kubernetes secret handling remains example-level

## Recommended Deployment Posture Today

For current use, the most realistic deployment model is:

- local development via PNPM or Docker Compose
- backend container builds through the existing Dockerfile
- Kubernetes as an implementation target, not yet a turnkey production package
