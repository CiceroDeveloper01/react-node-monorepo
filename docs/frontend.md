# Frontend

## Primary Frontend

The primary frontend is `web-react`.

It is a Vite-based React application with TypeScript, React Router, React Query, React Hook Form, Zod, and a reusable CRUD component layer.

`web-next` exists in the monorepo, but based on the current source it is still an experimental scaffold.

## Feature-Based Architecture

The React app is organized primarily by feature:

- `auth`
- `dashboard`
- `categories`
- `customers`
- `suppliers`
- `products`
- `supplierProducts`
- `users`
- `address-lookup`

This is a sensible fit for ERP-style interfaces because:

- route pages align with business domains
- hooks, schemas, API helpers, and UI can evolve together
- cross-feature UI stays reusable without forcing everything into global folders

## Components Vs Features

The app separates concerns reasonably well:

- `src/features/*` contains domain-facing screens, hooks, schemas, and feature-specific dialogs
- `src/components/*` contains shared layout, CRUD helpers, feedback, and UI primitives
- `src/lib/*` contains infrastructure concerns such as Axios, env access, and query client setup
- `src/services/*` contains service contracts and backend-facing implementations

This gives the codebase a practical balance between reuse and local feature cohesion.

## Routing

Routing is defined with React Router's data APIs via `createBrowserRouter`.

Current route groups include:

- `/login`
- `/access-denied`
- authenticated layout routes
- role-gated sections for admin, customer, and supplier experiences

Examples:

- admins can access dashboard, categories, and users
- customers can access customer pages
- suppliers can access suppliers, products, and supplier-product pages

## Auth Flow

The frontend auth flow is more than a simple token store.

It currently includes:

- persistent session storage
- automatic bearer token injection
- refresh token retry on `401`
- session clearing and redirect on refresh failure
- role-aware navigation decisions

The `AuthProvider` centralizes this behavior and exposes:

- session state
- authentication status
- login
- logout
- role checks

## API Layer

There are two useful abstractions in the app:

- an Axios instance with correlation ID injection
- an `apiClient` that unwraps the backend response envelope

This means feature code usually works with typed data instead of raw transport details.

Service contracts also help testability by keeping API usage behind injectable service containers.

## React Query Usage

React Query is used for:

- list retrieval
- option loading for dependent selects
- create, update, and delete mutations
- invalidation after writes

The query key patterns are feature-local and easy to follow.

This is a good fit for CRUD-heavy screens where server state is the main source of truth.

## Forms And Validation

Forms are built with:

- React Hook Form
- Zod schemas
- resolver integration

This gives each feature:

- client-side validation close to the UI
- typed form values
- predictable error handling

## Reusable CRUD Patterns

The app includes shared CRUD building blocks such as:

- `CrudPageFactory`
- `FormDialogFactory`
- `DataTable`
- pagination and toolbar components
- row actions
- empty states

This is one of the strongest signals that the frontend is being shaped as a maintainable product UI rather than a set of isolated pages.

## Test Structure

The frontend test suite currently focuses on:

- route-level pages
- form dialogs
- address lookup dialog behavior

The tests are written with:

- Vitest
- Testing Library
- JSDOM

Coverage is meaningful for the main CRUD surface, though not yet exhaustive.

## Experimental Next.js App

`web-next` currently appears to be a default-style Next.js app scaffold.

Based on the current repository structure, it should be documented as:

- experimental
- in progress
- not equivalent to `web-react`

That is important for contributor clarity and for public presentation.

## Current Frontend Gaps

- there is no repository-level design system documentation yet
- `web-next` does not currently communicate a concrete architectural role
- route and API prefix conventions mirror some backend inconsistencies
- deployment guidance for frontend hosting is not yet defined at the same depth as the backend
