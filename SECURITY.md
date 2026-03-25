# Security Policy

## Supported Scope

The main security surface in this repository currently lives in:

- `api-prisma`
- `web-react`

The following areas are present but should be treated as incomplete or lower-confidence until they mature:

- `api-typeorm`
- `web-next`

## Reporting a Vulnerability

Please do not open public issues for security-sensitive findings.

Instead, report vulnerabilities privately to the repository owner or maintainer through the hosting platform's private contact options.

Because no dedicated security email is declared in the current repository metadata, adding one is recommended before broader public distribution.

## What To Include

Please include:

- affected area or file
- impact summary
- reproduction steps
- proof of concept, if safe
- suggested mitigation, if known

## Security Notes For This Repository

Security-relevant features currently present in `api-prisma` include:

- JWT authentication with access and refresh tokens
- role-based and permission-based authorization
- rate limiting backed by Redis
- structured request and audit logging
- request correlation IDs

Areas that should be reviewed carefully before public production use:

- secret management in local and Kubernetes examples
- default admin seed credentials
- route consistency and authorization coverage
- CI and dependency scanning, which are not yet documented at the workspace level

## Disclosure

Please allow maintainers reasonable time to confirm and address a report before public disclosure.
