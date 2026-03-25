# Testing

## Overview

The repository has meaningful test coverage in the primary backend and frontend, although coverage is not yet complete across every module or deployment path.

The most mature test surfaces are:

- `api-prisma`
- `web-react`

## Backend Unit Tests

`api-prisma` includes unit tests for:

- domain entities
- value objects
- mappers
- services
- filters
- selected repository behavior
- cache key helpers

This is a strong signal that business logic is being exercised below the controller layer.

## Backend E2E Tests

The backend also contains e2e tests for:

- categories
- customers
- suppliers
- products
- supplier products
- users
- address lookup

This gives confidence around the main ERP API surface.

## Frontend Tests

`web-react` includes tests for:

- dashboard page
- categories pages and dialogs
- customers pages and dialogs
- suppliers pages and dialogs
- products pages and dialogs
- supplier products page
- CEP lookup dialog

The frontend tests are mainly component and page level, which is a practical match for the current app shape.

## Coverage

Coverage commands exist for the backend:

```bash
pnpm --filter api-prisma test:cov
```

The repository also contains references to coverage output folders, but generated coverage artifacts should not be treated as source documentation.

Frontend coverage reporting was not clearly configured in the checked-in Vitest setup, so that appears to be a likely next step rather than a finished capability.

## Folder Structure

Representative test locations:

- `api-prisma/src/**/__tests__`
- `api-prisma/src/**/*.spec.ts`
- `api-prisma/test/**/*.e2e-spec.ts`
- `web-react/src/features/**/__tests__`
- `web-react/src/components/**/*.test.tsx`

## Useful Commands

Backend:

```bash
pnpm --filter api-prisma test
pnpm --filter api-prisma test:e2e
pnpm --filter api-prisma test:cov
```

Frontend:

```bash
pnpm --filter web-react test
pnpm --filter web-react test:watch
```

## Gaps

Current testing gaps or likely next improvements:

- no clear repository-level CI test workflow is documented
- `api-typeorm` has only starter-level tests
- `web-next` has no meaningful application test surface yet
- deployment and infrastructure validation are not covered here
- contract tests between frontend and backend are not documented

## Practical Assessment

This repository already tests real behavior in the main stack.

That matters. The test suite is not exhaustive, but it is substantial enough to support ongoing refactoring and documentation with reasonable confidence.
