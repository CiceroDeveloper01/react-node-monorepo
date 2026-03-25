# Roadmap

This roadmap reflects what is visible in the repository today, not an idealized product pitch.

## Done

- Modular NestJS backend with business modules for core ERP entities
- Prisma schema, migrations, and seed flow
- JWT authentication with refresh token storage and revocation
- RBAC with roles and permissions
- React frontend for the main CRUD workflows
- Dashboard summary backend and UI
- Address lookup integration
- Redis-backed cache and rate limiting
- OpenTelemetry instrumentation and structured logging
- Dockerfile and Docker Compose support for the primary backend
- Kubernetes base and overlays for backend deployment

## In Progress

- Repository-level open source polish and maintainership signals
- API consistency across route prefixes and conventions
- Hardening of deployment and secret management practices
- Clarifying the role of `api-typeorm`
- Clarifying the role of `web-next`

## Planned

- CI pipeline for lint, test, and build verification
- Release strategy and semantic versioning
- Better maintainer metadata and public project branding
- Expanded frontend deployment documentation
- Stronger architecture docs for shared packages if the monorepo grows
- More explicit health checks, readiness strategy, and operational runbooks
- Additional test depth around auth, permissions, and failure paths
- Decision on whether the project remains a modular monolith long term or starts extracting bounded services
