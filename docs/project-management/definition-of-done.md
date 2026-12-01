# Definition of Done (DoD)

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Engineering Quality & Delivery Governance  
**Author:** Engineering Lead & QA Architect  
**Status:** Approved Standard (Stage 4.1)  
**Date:** 2026-11-30  

---

## 1. Principles of Done

A user story or technical task in the Railway Express Ticket Booking System is **NOT** done merely because code was written, compiled, or pushed.

To be marked **Done**, an item must meet strict, verifiable criteria across functionality, contract compliance, security, automated testing, error resilience, performance, and documentation.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        DEFINITION OF DONE (DoD)                        │
├──────────────────┬──────────────────┬──────────────────┬───────────────┤
│  Implementation  │  Test Coverage   │     Security     │ API Contracts │
│    & Schema      │   & Concurrency  │     & RBAC       │  & Envelopes  │
├──────────────────┼──────────────────┼──────────────────┼───────────────┤
│  • Zod Validated │  • Unit >= 80%   │  • Better Auth   │  • Shared DTO │
│  • Prisma / Atlas│  • Supertest API │  • RBAC Guard    │  • Envelope OK│
│  • Clean Code    │  • Concurrency   │  • IDOR Scoped   │  • Safe Errors│
└──────────────────┴──────────────────┴──────────────────┴───────────────┘
```

---

## 2. Universal Definition of Done Checklist

Every implementable backlog item (User Story or Technical Task) must satisfy the following 8 verification gates before transitioning to `Done`:

### Gate 1: Implementation & Architecture Compliance
- [ ] Code strictly adheres to the approved modular monolith architecture (ADR-001) and MongoDB Atlas model (ADR-007).
- [ ] No SQL-specific or relational assumptions exist; MongoDB ObjectId identifiers and aggregation pipelines are used properly.
- [ ] Multi-document state transitions (booking creation, hold reservation, payment confirmation) execute inside atomic Prisma transactions (`prisma.$transaction`).
- [ ] Code compiles with zero TypeScript errors (`tsc --noEmit`).
- [ ] Linter and formatter pass cleanly with zero warnings or errors (`eslint`, `prettier`).

### Gate 2: Shared Contracts & Input Validation
- [ ] All request bodies, query parameters, and route parameters are validated using `@railway/shared` Zod schemas.
- [ ] Frontend form components share the exact Zod schemas as backend controllers; zero duplicate DTO definitions.
- [ ] Invalid inputs return HTTP `400 Bad Request` with structured field-level error messages in the `error.details` array.
- [ ] Raw Prisma database models are NEVER leaked directly through the API; only sanitized DTOs are returned.

### Gate 3: Response Standards & Error Envelopes
- [ ] All successful responses follow the standard envelope:
  ```json
  { "success": true, "data": { ... } }
  ```
- [ ] All failure responses follow the standard error envelope:
  ```json
  { "success": false, "error": { "code": "STRING_CODE", "message": "...", "details": [] } }
  ```
- [ ] Database errors (e.g. MongoDB `E11000` / Prisma `P2002`) are caught and mapped to standard API error codes (`SEAT_ALREADY_RESERVED`, `409 Conflict`) without leaking raw database stack traces.

### Gate 4: Security, RBAC & Resource Scoping
- [ ] Authentication is verified using Better Auth HTTP-only, secure, `SameSite=Lax` cookies; zero usage of `localStorage` for session credentials.
- [ ] Role authorization middleware (`requireRole('operator')`, `requireRole('admin')`) guards all protected routes; unauthorized access returns `401 Unauthorized` or `403 Forbidden`.
- [ ] Insecure Direct Object Reference (IDOR) protection is enforced on all passenger endpoints: queries are strictly scoped by `userId: req.user.id`.
- [ ] Password hashes use Argon2id/bcrypt; plaintext passwords or secrets never appear in application logs or console traces.

### Gate 5: Automated Testing & Verification
- [ ] Unit tests pass for all business logic, validation schemas, and utility functions (target line coverage $\ge 80\%$).
- [ ] Integration tests using Supertest verify all success, boundary, and error flows against an active MongoDB replica set test database.
- [ ] For concurrency-critical endpoints (`POST /api/v1/bookings` hold creation), automated concurrent test scripts simulate racing requests to verify that exactly one reservation succeeds (`201`) and all conflicting attempts receive `409 Conflict`.
- [ ] All associated Acceptance Criteria (`AC-xxx`) defined in `docs/requirements/acceptance-criteria.md` pass verification.

### Gate 6: Performance & Non-Functional Thresholds
- [ ] Search endpoints respond with $P_{95} \le 300\text{ ms}$ under baseline load.
- [ ] Seat hold transaction endpoints respond with $P_{99} \le 500\text{ ms}$ under concurrent load.
- [ ] Database queries utilize proper indexes defined in `docs/database/index-strategy.md` (no unindexed full collection scans).

### Gate 7: User Experience & Accessibility (Frontend Tasks)
- [ ] UI is fully responsive across mobile (375px), tablet (768px), and desktop (1280px) viewports.
- [ ] Interactive seat maps and buttons provide clear visual feedback for `AVAILABLE`, `HELD`, and `BOOKED` states with accessible contrast ratios.
- [ ] Loading skeletons, empty states, and error alerts are implemented.
- [ ] 10-minute hold countdown timer accurately synchronizes with server expiration (`expiresAt`).

### Gate 8: Code Review, Documentation & Branch Management
- [ ] Pull request has been reviewed and approved by at least one peer or engineering lead.
- [ ] Git commit messages follow Conventional Commits standard (e.g., `feat(booking): add atomic hold reservation endpoint`).
- [ ] Relevant documentation (`docs/api/`, `docs/database/`, etc.) updated if API contracts or schemas were altered.
- [ ] Feature branch merges cleanly into `main` without merge conflicts.

---

## 3. Tiered Definition of Done by Task Type

| Task Type | Key Mandatory Focus Items |
| :--- | :--- |
| **Backend API Endpoint** | Zod input schema, Prisma transaction, Error Envelope, Supertest integration test, RBAC guard, $P_{99}$ latency check. |
| **Frontend Page / Component** | Responsive Tailwind styling, shadcn/ui accessibility, React Hook Form + Zod validation, error banner, loading skeleton, E2E check. |
| **Database Migration / Schema** | Prisma schema definition, `db push` verification on Atlas replica set, composite unique indexes, referential integrity check. |
| **Security / Auth Middleware** | HTTP-only cookie validation, role guard verification, unauthenticated/unauthorized test assertions, no sensitive data leakage. |
| **Testing / QA Automation** | Independent test isolation, clean teardown/seeding, deterministic concurrency assertions, CI pipeline passing. |

---

## 4. DoD Rejection Criteria (What is NOT Done)

An item must be immediately **rejected** from being marked `Done` if:
1. It relies on `localStorage` for session token storage instead of HTTP-only cookies.
2. It lacks database-level concurrency enforcement (e.g., relying on in-memory locks instead of MongoDB unique index).
3. It exposes raw Prisma database records without transformation through safe DTOs.
4. It lacks automated integration tests for error and boundary conditions.
5. It fails to handle expired seat hold payments with the mandated 48-hour refund message and queue record.
