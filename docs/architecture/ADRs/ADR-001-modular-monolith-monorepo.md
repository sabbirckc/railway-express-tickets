# ADR-001: Adoption of Modular Monolith in an npm Workspaces Monorepo

## Status
**Approved** (2026-11-29)

## Context
We are designing a production-oriented Railway Ticket Booking System. We evaluated whether to adopt a microservices architecture, a single monolithic repo without package boundaries, or a modular monolith organized across monorepo workspaces.

Key requirements:
- Clean separation between frontend (Next.js) and backend (Express.js).
- Shared TypeScript validation schemas (Zod) and DTOs without code duplication.
- Simple deployment and local development setup without distributed networking overhead.
- Clear path for future scaling without premature complexity.

## Decision
We adopt a **Modular Monolith** structure within a standardized **npm workspaces monorepo**:
- `apps/web`: Next.js frontend application.
- `apps/api`: Express.js backend application structured into domain modules (`auth`, `master-data`, `schedule-search`, `booking-engine`, `payment`, `manifest`).
- `packages/shared`: Shared pure TypeScript contracts, Zod schemas, and response envelopes.

## Consequences

### Positive
- **Zero Drift:** Frontend and backend share the exact same Zod validation schemas and DTO types.
- **Low Operational Overhead:** Single repository, single `git clone`, unified CI/CD, and single-command local setup via npm workspaces.
- **Enforced Boundaries:** Modular structure prevents circular dependencies and prohibits the frontend from accessing the database directly.
- **Microservices Ready:** If traffic necessitates isolating the booking engine in the future, its boundaries are already strictly delineated.

### Negative / Trade-offs
- Monorepo tooling requires deliberate path aliasing and workspace build orchestration.
- Developers must respect module boundaries within `apps/api` rather than making arbitrary cross-module direct imports.
