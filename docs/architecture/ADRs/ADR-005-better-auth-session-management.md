# ADR-005: Authentication Strategy with Better Auth and Role-Based Access Control (RBAC)

## Status
**Approved** (2026-11-29)

## Context
Railway ticket booking systems require secure authentication, robust session persistence, and role-based authorization:
- `passenger`: Can search, reserve seats, make payments, and view personal bookings.
- `operator`: Can view passenger manifests and update operational schedule delays for assigned trains.
- `admin`: Has global master data and user account permissions.

We needed a modern, TypeScript-first authentication solution that integrates cleanly with PostgreSQL and Express while avoiding cumbersome third-party SaaS vendor locks.

## Decision
We adopt **Better Auth** with server-side session management and role-based access control:
1. Better Auth manages authentication tables (users, sessions, accounts) inside PostgreSQL via Prisma.
2. Sessions are issued as secure, signed, HTTP-only cookies with `SameSite=Strict`.
3. Passwords are cryptographically hashed using standard one-way key derivation (Argon2id/bcrypt).
4. Express middleware validates session cookies on protected routes and extracts the user context (`req.user`).
5. A lightweight RBAC middleware (`requireRole(['passenger', 'operator', 'admin'])`) enforces authorization boundaries on controller endpoints.

## Consequences

### Positive
- **Session Security:** Eliminates XSS token theft risks associated with storing JWTs in `localStorage`.
- **Immediate Revocation:** Server-side sessions can be invalidated immediately upon logout or credential revocation.
- **Role Isolation:** Clean declarative guards (`requireRole(['admin'])`) protect sensitive operational endpoints.
- **Native TypeScript:** Fully typed session and user models across both backend and frontend clients.

### Negative / Trade-offs
- Each authenticated request requires a fast session lookup in PostgreSQL or session cache.
- Requires proper CORS and cookie domain configuration in production environments.
