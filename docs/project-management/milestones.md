# Project Milestones Specification

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Agile Delivery & Milestone Governance  
**Author:** Senior Agile Project Manager & Technical Delivery Manager  
**Status:** Approved Baseline (Stage 4.2)  
**Date:** 2026-11-30  

---

## 1. Project Planning Assumptions

### 1.1 Identification of Missing Planning Information
The following organizational planning parameters are currently not formally established by project stakeholders:
- Exact active engineering team size and headcount.
- Named developer assignments and specialized frontend/backend splits.
- Weekly engineering hours available per contributor.
- Target calendar deadline or hard market launch date.
- Dedicated QA / test automation engineer availability.
- Code review SLA and peer review bandwidth.

### 1.2 Provisional Planning Baseline (Subject to Approval)
To establish an actionable, reality-grounded engineering timeline, the following provisional assumptions are applied:
1. **Team Composition:** Assumed cross-functional squad of **3 Full-Stack Software Engineers** (1 Senior Full-Stack/Tech Lead, 1 Mid Backend/DB Engineer, 1 Mid Frontend/UI Engineer) + 0.5 QA Engineer.
2. **Sprint Duration:** Standard **2-week (10 working days)** sprints.
3. **Capacity & Velocity:**
   - 3 engineers $\times$ 30 productive hours/week $\approx$ 90 productive hours/week (180 hours/sprint).
   - Target estimated velocity: **35 to 40 Story Points per sprint**.
4. **Project Scope:** Strictly bounded by the approved MVP baseline (100 seats, point-to-point journeys, simulated payments, no cancellations/refunds except the post-expiration 48-hour SLA).
5. **Timeline Structure:** 6 execution sprints spanning **12 weeks**, concluding with production readiness.

> [!IMPORTANT]
> These assumptions are strictly provisional. If actual team size or sprint length differs, the timeline can be calibrated proportionally without altering the milestone architecture or critical path.

---

## 2. Major Project Milestones

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PROJECT MILESTONE ROADMAP                       │
├────────────┬──────────────────────────────────────────┬────────────────┤
│ Milestone  │ Description                              │ Target Window  │
├────────────┼──────────────────────────────────────────┼────────────────┤
│ M1         │ Requirements & Architecture Approved     │ Day 0 (Done)   │
│ M2         │ Monorepo & Backend Foundation Ready      │ Sprint 1 (W2)  │
│ M3         │ Authentication & Master Data Complete    │ Sprint 2 (W4)  │
│ M4         │ Train Search & Schedule Discovery Ready  │ Sprint 3 (W6)  │
│ M5         │ Concurrency-Safe Hold Engine Complete    │ Sprint 4 (W8)  │
│ M6         │ Simulated Payment & Ticketing Complete   │ Sprint 5 (W10) │
│ M7         │ Role Dashboards & UI Complete            │ Sprint 5 (W10) │
│ M8         │ Testing, Race Condition & Security Audit │ Sprint 6 (W12) │
│ M9         │ Production Deployment Ready              │ Sprint 6 (W12) │
└────────────┴──────────────────────────────────────────┴────────────────┘
```

---

### M1: Requirements and Architecture Approved
- **Milestone ID:** `M1`
- **Objective:** Finalize, reconcile, and approve all product requirements, PRD, domain models, ADRs, database designs, API contracts, security architectures, use cases, acceptance criteria, and product backlog.
- **Included Epics:** Foundational Documentation (Stage 1 through Stage 4.1).
- **Deliverables:**
  - `PRD.md`, `BUSINESS_RULES.md`, `SYSTEM_ARCHITECTURE.md`
  - ADR-001 through ADR-008
  - `database-design.md`, `api-specification.md`, `@railway/shared` contract draft
  - `use-cases.md`, `acceptance-criteria.md`, `business-rules.md`, `requirements-traceability.md`
  - `epics.md`, `product-backlog.md`, `task-breakdown.md`, `definition-of-done.md`
- **Acceptance Conditions:** Zero architectural contradictions; MongoDB Atlas and Better Auth compatibility ratified.
- **Dependencies:** Stakeholder approval.
- **Exit Criteria:** All core design artifacts committed and approved. Status: **COMPLETED**.

---

### M2: Monorepo and Backend Foundation Ready
- **Milestone ID:** `M2`
- **Objective:** Establish the working npm workspaces monorepo, MongoDB Atlas database connection with Prisma ORM, and the shared contracts package.
- **Included Epics:** `EPIC-001` (Project Foundation and Monorepo).
- **Deliverables:**
  - Root npm workspaces setup with `apps/api`, `apps/web`, and `packages/shared`.
  - Prisma client configured with MongoDB provider; initial `schema.prisma` committed.
  - `@railway/shared` package exporting Zod validation schemas, TypeScript interfaces, and API envelopes.
- **Acceptance Conditions:** `npm run build` succeeds across all workspaces; Prisma connects to Atlas replica set and runs `prisma db push` cleanly.
- **Dependencies:** `M1`.
- **Exit Criteria:** Foundation builds cleanly in CI with zero TypeScript errors. Target: **Sprint 1 (Week 2)**.

---

### M3: Authentication and Master Data Complete
- **Milestone ID:** `M3`
- **Objective:** Deliver fully operational Better Auth authentication with HTTP-only cookies, role-based access control (`passenger`, `operator`, `admin`), and administrative station/train master catalogs.
- **Included Epics:** `EPIC-002` (Authentication and Authorization), `EPIC-003` (Railway Master Data).
- **Deliverables:**
  - Registration, login, session, and logout API endpoints with password hashing.
  - `requireAuth` and `requireRole` middleware.
  - Next.js `/login` and `/register` pages with form validation.
  - Stations and Trains master data CRUD APIs with 100-seat uniform topology.
- **Acceptance Conditions:** Better Auth session persistence verified across API and web client; duplicate emails rejected (`409`); station uniqueness enforced.
- **Dependencies:** `M2`.
- **Exit Criteria:** `AC-001` to `AC-005`, `AC-025`, `AC-026` passing automated integration tests. Target: **Sprint 2 (Week 4)**.

---

### M4: Train Search and Schedule Discovery Functional
- **Milestone ID:** `M4`
- **Objective:** Enable point-to-point route creation, dated train schedule administration, and real-time public train search with dynamic seat availability aggregation.
- **Included Epics:** `EPIC-004` (Train Search and Schedule Management).
- **Deliverables:**
  - Route and schedule CRUD endpoints with schedule overlap collision detection.
  - `GET /api/v1/schedules/search` responding with $P_{95} \le 300\text{ ms}$.
  - Next.js search bar, station selectors, and responsive schedule cards.
  - Operator schedule status update endpoint (`ON_TIME`, `DELAYED`).
- **Acceptance Conditions:** Train search accurately computes real-time seat availability (`100 - (active holds + confirmed)`); zero-state results handled gracefully.
- **Dependencies:** `M3`.
- **Exit Criteria:** `AC-006` to `AC-008`, `AC-023`, `AC-027` passing verification. Target: **Sprint 3 (Week 6)**.

---

### M5: Booking Engine Complete (Seat Holds & Concurrency Engine)
- **Milestone ID:** `M5`
- **Objective:** Deliver the interactive visual 100-seat map, high-concurrency 10-minute atomic seat hold engine, and the atomic clean-and-insert hold replacement pattern.
- **Included Epics:** `EPIC-005` (Seat Availability and Reservation), `EPIC-006` (Booking Management).
- **Deliverables:**
  - Visual 20x5 interactive seat map with dynamic state rendering.
  - `POST /api/v1/bookings` transactional hold endpoint with 10-minute TTL.
  - MongoDB unique index constraint handling (`E11000`/`P2002` $\rightarrow$ `409 Conflict`).
  - Atomic clean-and-insert query replacing expired holds per ADR-008.
  - Synchronized client countdown timer.
- **Acceptance Conditions:** High-concurrency collision tests prove zero double-booking; concurrent requests for identical seats yield exactly 1 success (`201`) and all others receive `409 Conflict`.
- **Dependencies:** `M4`.
- **Exit Criteria:** `AC-009` to `AC-013` passing verification. Target: **Sprint 4 (Week 8)**.

---

### M6: Simulated Payment and Ticketing Complete
- **Milestone ID:** `M6`
- **Objective:** Implement simulated payment gateway processing, transactional confirmation, the post-expiration 48-hour refund queue SLA, and digital e-ticket issuance with unique PNR and QR code.
- **Included Epics:** `EPIC-007` (Simulated Payment), `EPIC-008` (Ticket Generation).
- **Deliverables:**
  - Simulated payment adapter supporting `SUCCESS` and `FAIL` outcomes with idempotency.
  - Atomic transition to `CONFIRMED` upon payment success.
  - Post-expiration payment rejection (`422`) with exact 48-hour refund message and queue record.
  - Unique PNR generator and digital e-ticket page with printable CSS layout.
- **Acceptance Conditions:** Payments on expired holds correctly trigger `SEAT_UNAVAILABLE_REFUND_PENDING` and display exact message; confirmed bookings generate verifiable PNR.
- **Dependencies:** `M5`.
- **Exit Criteria:** `AC-014` to `AC-016`, `AC-018`, `AC-019` passing verification. Target: **Sprint 5 (Week 10)**.

---

### M7: Passenger, Operator, and Admin Dashboards Complete
- **Milestone ID:** `M7`
- **Objective:** Finalize user-facing dashboards across all three roles: passenger order history, operator passenger manifests with CSV export, and admin master data/refund queue governance.
- **Included Epics:** `EPIC-009` (Passenger Dashboard), `EPIC-010` (Operator Dashboard), `EPIC-011` (Admin Dashboard).
- **Deliverables:**
  - Passenger `/my-bookings` portal with upcoming/past journey categorization.
  - Operator `/operator/dashboard` and passenger manifest table with CSV export.
  - Admin `/admin/users` role assignment with single-admin protection guardrail.
  - Admin `/admin/payments` refund queue review interface.
- **Acceptance Conditions:** IDOR protection prevents unauthorized booking access (`AC-017`); operator manifest lists passengers ordered by seat 1 to 100 (`AC-021`); last admin cannot be demoted (`AC-029`).
- **Dependencies:** `M6`.
- **Exit Criteria:** `AC-017`, `AC-020` to `AC-022`, `AC-028` to `AC-030` passing verification. Target: **Sprint 5 (Week 10)**.

---

### M8: Testing and Security Verification Complete
- **Milestone ID:** `M8`
- **Objective:** Execute full automated testing suites, automated race condition stress testing (50+ concurrent requests), Playwright E2E journeys, and security auditing (OWASP Top 10, Helmet, CORS, Rate Limiting).
- **Included Epics:** `EPIC-012` (Testing and Quality Assurance).
- **Deliverables:**
  - Unit test suite achieving $\ge 80\%$ line coverage.
  - Concurrency stress test verifying hardware-level locking under load.
  - End-to-end Playwright test suite validating full search-to-ticket journey.
  - Security audit report verifying CORS, Helmet headers, and rate limiting.
- **Acceptance Conditions:** All 30 acceptance criteria scenarios pass in CI; zero double-booking under stress test; zero high/critical security vulnerabilities.
- **Dependencies:** `M7`.
- **Exit Criteria:** CI pipeline green; QA sign-off granted. Target: **Sprint 6 (Week 11)**.

---

### M9: Production Deployment Ready
- **Milestone ID:** `M9`
- **Objective:** Package containerized production builds, validate environment variables on startup, configure health checks, and complete deployment dry-run.
- **Included Epics:** `EPIC-013` (Deployment and Production Readiness).
- **Deliverables:**
  - Multi-stage Dockerfiles for backend and frontend.
  - Health check probes (`/health/live`, `/health/ready`).
  - Production configuration and operational runbook.
- **Acceptance Conditions:** Container images build cleanly; containers start up, pass health probes, connect to MongoDB Atlas, and handle traffic under load.
- **Dependencies:** `M8`.
- **Exit Criteria:** Production release candidate tagged; handover documentation approved. Target: **Sprint 6 (Week 12)**.
