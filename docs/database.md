# Database

## Overview

The primary data model is defined in `api-prisma/prisma/schema.prisma`.

The backend uses PostgreSQL through Prisma, with the `multiSchema` preview feature enabled.

Two schemas are used:

- `Business`
- `Security`

This separation is a strong design choice because it keeps operational business data distinct from auth and audit concerns.

## Prisma Schema Role

The Prisma schema is the source of truth for:

- table and relation definitions
- enum declarations
- schema boundaries
- migration generation
- Prisma client generation

In this repository, Prisma is not just a query tool. It is the primary persistence contract of the main backend.

## Migrations

The repository includes real migration history under `api-prisma/prisma/migrations`.

Visible migration themes include:

- initial business schema
- customer multi-address support
- supplier address and person association changes
- auth and RBAC
- security and multi-schema support
- audit log support
- effective user-role permissions

That history shows the data model is actively evolving rather than frozen.

## Seed

The seed script currently creates:

- payment terms
- permissions
- roles
- role-permission associations
- a default admin user
- an admin role assignment

Notable seed behavior:

- refresh and auth-related security structures depend on the seeded roles and permissions
- default credentials are suitable for local development only and should not survive into public production use

## Core Entities

## Customers

`Customer` stores:

- `id`
- `name`
- `email`
- `cpf`
- `phone`
- `birthDate`
- timestamps

Customer addresses are modeled in the separate `Address` table and linked by `personId` plus `origin=CUSTOMER`.

That relationship is inferred from schema naming and application logic because the Prisma schema does not define a direct relational field from `Customer` to `Address`.

## Suppliers

`Supplier` stores:

- `companyName`
- `cnpj`
- `email`
- `website`
- `phone`
- `accountManager`
- timestamps

Supplier addresses also appear to use the shared `Address` table with `origin=SUPPLIER`, inferred from schema naming and service behavior.

Suppliers relate to:

- `SupplierProduct`
- `SupplierPaymentTerm`

## Products

`Product` stores:

- `name`
- `categoryId`
- timestamps

Products belong to a category and participate in supplier-product relationships.

## Categories

`Category` stores:

- `name`
- timestamps

Categories are the classification layer for products.

## SupplierProducts

`SupplierProduct` is a join entity between supplier and product with business fields:

- `cost`
- `leadTimeDays`
- `minOrderQty`
- `supplierSku`
- `isPreferred`
- timestamps

This is more than a simple join table. It models the supplier catalog relationship and commercial terms.

## Users And Roles

The `Security` schema contains:

- `User`
- `Role`
- `Permission`
- `UserRole`
- `RolePermission`
- `UserRolePermission`
- `RefreshToken`
- `AuditLog`

The presence of both `RolePermission` and `UserRolePermission` indicates the design supports:

- role-derived permissions
- effective permissions at a user-role association level

The exact long-term semantics are inferred from naming and migration history, but the intention is clearly richer than single-table RBAC.

## PaymentTerms

`PaymentTerm` stores:

- `name`
- installment JSON
- active flag
- timestamps

Suppliers connect to payment terms through `SupplierPaymentTerm`.

This suggests payment conditions are treated as reusable catalog data rather than copied attributes.

## Address Model

The `Address` table is shared and includes:

- zip code
- street
- number
- complement
- district
- city
- state
- origin
- `personId`

Because `personId` is not enforced as a foreign key in Prisma relations, this is a polymorphic association pattern.

That choice provides flexibility, but it also means:

- referential integrity is partly enforced by application logic
- documentation needs to be explicit about the inferred relationship

## Audit And Security Data

`AuditLog` stores:

- acting user
- action
- entity
- entity ID
- HTTP method
- endpoint
- IP
- correlation ID
- timestamp

This is a valuable operational table, especially for admin-oriented ERP workflows.

## Current Modeling Notes

- The dual-schema strategy is implemented, not hypothetical.
- Address relationships are inferred from naming and code rather than modeled as strict Prisma relations.
- The presence of multi-schema security tables suggests the platform is designed for stronger governance over time, even if some workflows are still in progress.
