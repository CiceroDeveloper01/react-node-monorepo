# Contributing

Thank you for considering a contribution to this repository.

This project is evolving, and contributions that improve clarity, correctness, testability, and maintainability are especially valuable.

## What To Work On

Good contribution areas include:

- documentation improvements
- bug fixes
- architectural consistency
- tests for uncovered behavior
- developer experience improvements
- safer environment and deployment defaults

Please avoid large feature additions that change the project direction without first opening an issue or proposal.

## Project Status

This is a real codebase, but it is still in progress.

Please keep these expectations in mind:

- `api-prisma` is the main implementation
- `web-react` is the main frontend
- `api-typeorm` is currently minimal
- `web-next` is experimental

When in doubt, optimize contributions around the primary stack first.

## Local Setup

Install dependencies from the workspace root:

```bash
pnpm install
```

Run the primary backend:

```bash
pnpm dev:api:prisma
```

Run the primary frontend:

```bash
pnpm dev:web:react
```

## Development Guidelines

- Keep module boundaries clear.
- Prefer explicit interfaces and dependency injection over hidden coupling.
- Preserve the clean architecture style already present in `api-prisma`.
- Do not document or commit generated folders such as `node_modules`, `dist`, coverage output, reports, logs, or similar build artifacts.
- Do not add features to documentation unless they are implemented or clearly marked as inferred or in progress.

## Code Style

- TypeScript is the default language across the main applications.
- Keep naming aligned with the existing module structure.
- Add tests when behavior changes.
- Prefer small, reviewable pull requests over broad rewrites.

## Testing

Useful commands:

```bash
pnpm --filter api-prisma test
pnpm --filter api-prisma test:e2e
pnpm --filter web-react test
```

If you cannot run a test locally, say so clearly in your change description.

## Documentation Changes

Documentation is treated as part of the product surface.

When updating docs:

- write in clear professional English
- distinguish implemented behavior from inferred intent
- call out inconsistencies honestly
- avoid overselling production readiness

## Pull Requests

Please include:

- a concise summary of the change
- why the change was made
- test evidence, if applicable
- screenshots for frontend changes, if relevant
- notes about gaps, assumptions, or follow-up work

## Architecture Changes

If your change affects module boundaries, persistence strategy, API shape, or deployment approach, update:

- [docs/architecture.md](/home/cicero/react-node-monorepo/apps/docs/architecture.md)
- [docs/architecture-decisions.md](/home/cicero/react-node-monorepo/apps/docs/architecture-decisions.md)

## Community Standards

By participating, you agree to follow the [CODE_OF_CONDUCT.md](/home/cicero/react-node-monorepo/apps/CODE_OF_CONDUCT.md).
