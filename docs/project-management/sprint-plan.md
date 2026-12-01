# Sprint Execution Plans

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Agile Delivery & Sprint Backlogs  
**Author:** Senior Agile Project Manager & Engineering Lead  
**Status:** Approved Engineering Schedule (Stage 4.2)  
**Date:** 2026-11-30  

---

## 1. Sprint Architecture & Velocity Baseline

The project is structured into **6 two-week sprints** (12 weeks total), executing all 13 epics across cross-functional workstreams.

### Sprint Overview

| Sprint | Primary Focus / Goal | Milestone | User Stories Included | Story Points | Risk Level |
| :---: | :--- | :---: | :--- | :---: | :---: |
| **Sprint 1** | Monorepo Setup, Prisma MongoDB & Shared Contracts | `M2` | `US-001`, `US-002`, `US-003`, `US-031` | 18 SP | Low |
| **Sprint 2** | Better Auth, RBAC & Railway Master Catalogs | `M3` | `US-004`, `US-005`, `US-006`, `US-007`, `US-008`, `US-009`, `US-029` | 38 SP | Medium |
| **Sprint 3** | Routes, Schedules, Train Search & Operator Delays | `M4` | `US-010`, `US-011`, `US-012`, `US-025`, `US-027` | 34 SP | Medium |
| **Sprint 4** | Visual Seat Map, Atomic Hold Engine & ADR-008 Clean-and-Insert | `M5` | `US-013`, `US-014`, `US-015`, `US-016`, `US-017` | 42 SP | **HIGH** |
| **Sprint 5** | Simulated Payments, E-Ticketing, 48h Refund & Dashboards | `M6`, `M7` | `US-018`, `US-019`, `US-020`, `US-021`, `US-022`, `US-023`, `US-024`, `US-026`, `US-028`, `US-030` | 66 SP | **HIGH** |
| **Sprint 6** | Concurrency Stress Testing, Playwright E2E & Production Deploy | `M8`, `M9` | `US-032`, `US-033`, `US-034`, `US-035`, `US-036` | 29 SP | **HIGH** |
| **Total** | | | **36 User Stories** | **227 SP** | |

---

## 2. Detailed Sprint Specifications

### Sprint 1: Monorepo Setup, Prisma MongoDB & Shared Contracts
- **Sprint Window:** Weeks 1 – 2 (Days 1 – 10)
- **Target Milestone:** `M2` (Monorepo & Backend Foundation Ready)
- **Sprint Goal:** Initialize the npm workspaces monorepo, configure Prisma with MongoDB Atlas, build the `@railway/shared` contract package, and verify unit testing infrastructure.
- **Included Epics:** `EPIC-001`, `EPIC-012`
- **Included User Stories:**
  - `US-001`: Initialize Monorepo Workspaces & Root Build Orchestration (3 SP)
  - `US-002`: Configure Prisma MongoDB Provider & Initial Schema (5 SP)
  - `US-003`: Establish `@railway/shared` Validation & Envelopes Package (5 SP)
  - `US-031`: Automated Unit Testing for Shared Schemas & Domain Logic (5 SP)
- **Technical Tasks:** `TASK-001` through `TASK-006`, `TASK-041`.
- **Dependencies:** M1 documentation approved.
- **Expected Deliverables:**
  - Clean monorepo directory tree (`apps/api`, `apps/web`, `packages/shared`).
  - Compiled `@railway/shared` package with Zod validation schemas and API response envelopes.
  - Working Prisma client connected to MongoDB Atlas development cluster; `prisma db push` creating initial collection indexes.
- **Sprint Acceptance Criteria:**
  - `npm run build` succeeds from root with zero TypeScript errors.
  - Vitest runs cleanly with 100% test pass rate on shared schemas.
  - Gate 1 and Gate 2 DoD verified.

---

### Sprint 2: Better Auth, RBAC & Railway Master Catalogs
- **Sprint Window:** Weeks 3 – 4 (Days 11 – 20)
- **Target Milestone:** `M3` (Authentication & Master Data Complete)
- **Sprint Goal:** Implement secure Better Auth session authentication with HTTP-only cookies, role-based access control (`passenger`, `operator`, `admin`), station/train master catalogs, and frontend auth pages.
- **Included Epics:** `EPIC-002`, `EPIC-003`, `EPIC-011`
- **Included User Stories:**
  - `US-004`: Passenger Account Registration (8 SP)
  - `US-005`: User Authentication & Session Lifecycle Management (5 SP)
  - `US-006`: RBAC Middleware for Operator and Admin Endpoints (5 SP)
  - `US-007`: Next.js Auth Pages, Navbar Session State & Route Middleware (5 SP)
  - `US-008`: Administrative Station Catalog Management (5 SP)
  - `US-009`: Train Profile Creation with Deterministic 100-Seat Seeding (5 SP)
  - `US-029`: User Management Table with Role Promotion and Guardrails (5 SP)
- **Technical Tasks:** `TASK-007` through `TASK-015`, `TASK-039`.
- **Dependencies:** Sprint 1 completion.
- **Expected Deliverables:**
  - `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/session`.
  - Express `requireAuth` and `requireRole` middleware.
  - Station CRUD (`/api/v1/admin/stations`) and Train CRUD (`/api/v1/admin/trains`) endpoints.
  - Next.js `/register` and `/login` pages with client-side Zod validation.
- **Sprint Acceptance Criteria:**
  - User can register and log in; HTTP-only cookie attached with `SameSite=Lax`.
  - Accessing `/api/v1/admin/*` as passenger returns `403 Forbidden`.
  - `AC-001` through `AC-005`, `AC-025`, `AC-026`, `AC-028`, `AC-029` pass integration tests.

---

### Sprint 3: Train Search, Routes, Schedules & Operator Delays
- **Sprint Window:** Weeks 5 – 6 (Days 21 – 30)
- **Target Milestone:** `M4` (Train Search & Schedule Discovery Functional)
- **Sprint Goal:** Implement point-to-point routes, dated train schedules with overlap collision prevention, real-time train search with live seat availability counters, and operator delay announcements.
- **Included Epics:** `EPIC-004`, `EPIC-010`
- **Included User Stories:**
  - `US-010`: Route Definition & Operational Schedule Creation (8 SP)
  - `US-011`: Train Search by Origin, Destination & Journey Date (8 SP)
  - `US-012`: Real-Time Delay and Status Updates by Operator (5 SP)
  - `US-025`: Operator Operational Dashboard for Daily Schedules (8 SP)
  - `US-027`: Operational Status Console with Audit Logging (5 SP)
- **Technical Tasks:** `TASK-016` through `TASK-020`, `TASK-035`, `TASK-037`.
- **Dependencies:** Sprint 2 completion.
- **Expected Deliverables:**
  - Route & Schedule administrative APIs with train overlap checks (`409 Conflict`).
  - Search API (`GET /api/v1/schedules/search`) computing real-time seat counts.
  - Frontend search interface with station autocomplete, datepicker, and schedule results cards.
  - Operator daily schedule dashboard and delay update modal.
- **Sprint Acceptance Criteria:**
  - Train search endpoint responds with $P_{95} \le 300\text{ ms}$.
  - Overlapping schedule assignment for identical train is rejected (`AC-027`).
  - `AC-006` through `AC-008`, `AC-023`, `AC-024` pass verification.

---

### Sprint 4: Visual Seat Map, Atomic Hold Engine & ADR-008 Clean-and-Insert
- **Sprint Window:** Weeks 7 – 8 (Days 31 – 40)
- **Target Milestone:** `M5` (Booking Engine Complete)
- **Sprint Goal:** Deliver the interactive visual 100-seat map, concurrency-safe 10-minute temporary seat hold transaction, atomic clean-and-insert replacement for expired holds, and the synchronized checkout countdown timer.
- **Included Epics:** `EPIC-005`, `EPIC-006`
- **Included User Stories:**
  - `US-013`: Interactive Visual 20x5 Seat Map with Real-Time Statuses (8 SP)
  - `US-014`: Atomic 10-Minute Seat Hold Creation with Unique Constraint (13 SP) *(HIGH RISK)*
  - `US-015`: Atomic Clean-and-Insert Pattern for Expired Holds (8 SP) *(HIGH RISK)*
  - `US-016`: Booking State Machine Management (5 SP)
  - `US-017`: Passenger Details Capture & Synchronized 10-Minute Countdown (8 SP)
- **Technical Tasks:** `TASK-021` through `TASK-026`.
- **Dependencies:** Sprint 3 completion.
- **Expected Deliverables:**
  - `GET /api/v1/schedules/:id/seats` dynamically rendering 100 seat states.
  - Next.js visual 20x5 seat canvas with multi-seat selection and real-time status styles.
  - `POST /api/v1/bookings` transactional hold engine backed by composite unique index `@@unique([tripId, seatNumber])`.
  - Atomic clean-and-insert query deleting expired holds (`expiresAt <= NOW()`) prior to insert.
  - Next.js `/checkout` page with passenger input fields and animated 10:00 countdown timer.
- **Sprint Acceptance Criteria:**
  - Concurrent hold attempts on identical seats yield exactly 1 success (`201`) and all others receive `409 Conflict` (`SEAT_ALREADY_RESERVED`).
  - Expired hold seats are atomically re-bookable without manual cleanup (`AC-012`).
  - `AC-009` through `AC-013` pass verification.

---

### Sprint 5: Simulated Payments, E-Ticketing, 48h Refund & Dashboards
- **Sprint Window:** Weeks 9 – 10 (Days 41 – 50)
- **Target Milestones:** `M6` (Simulated Payment & Ticketing), `M7` (Role Dashboards)
- **Sprint Goal:** Complete the simulated payment gateway, transactional booking confirmation, post-expiration 48-hour refund queue SLA, digital e-ticket generation with PNR/QR, and all role-specific dashboards.
- **Included Epics:** `EPIC-007`, `EPIC-008`, `EPIC-009`, `EPIC-010`, `EPIC-011`
- **Included User Stories:**
  - `US-018`: Simulated Payment Adapter with Deterministic Outcomes (8 SP)
  - `US-019`: Atomic Confirmation of Booking and Seats upon Payment Success (8 SP) *(HIGH RISK)*
  - `US-020`: Handle Payment on Expired Hold with Mandatory 48-Hour Refund Notice (8 SP) *(HIGH RISK)*
  - `US-021`: Unique PNR Generation & Digital Ticket Record Creation (5 SP)
  - `US-022`: Digital E-Ticket UI with QR Code & Printable CSS Layout (5 SP)
  - `US-023`: Passenger Bookings Dashboard (Upcoming vs. Past Journeys) (5 SP)
  - `US-024`: Read-Only Cancellation Terms & Non-Refundable Notice (3 SP)
  - `US-026`: Passenger Manifest Ordered by Seat with CSV Export (8 SP)
  - `US-028`: Unified Admin Console for Railway Master Catalogs (8 SP)
  - `US-030`: Operational Booking Monitor & Refund Queue Reconciliation (8 SP)
- **Technical Tasks:** `TASK-027` through `TASK-034`, `TASK-036`, `TASK-038`, `TASK-040`.
- **Dependencies:** Sprint 4 completion.
- **Expected Deliverables:**
  - `POST /api/v1/payments/simulate` supporting `SUCCESS` and `FAIL` outcomes with idempotency.
  - Atomic confirmation transaction transitioning booking to `CONFIRMED` and seats to `BOOKED`.
  - Payment on expired hold rejected (`422`), queuing `REFUND_PENDING` record and displaying:
    > *"Ticket is not available anymore. Your money will be refunded in 48 hours."*
  - Digital e-ticket view with unique PNR locator, QR code, and print stylesheet.
  - Passenger `/my-bookings`, Operator Manifest with CSV export, and Admin Refund Monitor.
- **Sprint Acceptance Criteria:**
  - Payment on expired hold creates refund record and surfaces exact notification (`AC-015`).
  - Confirmed tickets generate unique non-colliding PNRs (`AC-018`).
  - Operator manifest displays passengers ordered by seat 1 to 100 (`AC-021`).
  - IDOR scoping prevents passenger from viewing other users' tickets (`AC-019`).

---

### Sprint 6: Concurrency Stress Testing, Playwright E2E & Production Deploy
- **Sprint Window:** Weeks 11 – 12 (Days 51 – 60)
- **Target Milestones:** `M8` (Testing & Security Audit), `M9` (Production Readiness)
- **Sprint Goal:** Execute automated high-concurrency race condition testing (50+ simultaneous requests), complete Playwright E2E journey automation, conduct security auditing, package Docker containers, and complete deployment dry-run.
- **Included Epics:** `EPIC-012`, `EPIC-013`
- **Included User Stories:**
  - `US-032`: Stress Test Suite for Concurrent Seat Holds & Collisions (8 SP) *(HIGH RISK)*
  - `US-033`: End-to-End Test Suite for Search $\rightarrow$ Hold $\rightarrow$ Pay $\rightarrow$ Ticket Journey (8 SP)
  - `US-034`: Dockerfiles & Environment Variable Validation (5 SP)
  - `US-035`: Liveness/Readiness Probes & Structured Logging (3 SP)
  - `US-036`: Security Headers, CORS Whitelist & Rate Limiting Middleware (5 SP)
- **Technical Tasks:** `TASK-042` through `TASK-046`.
- **Dependencies:** Sprint 5 completion.
- **Expected Deliverables:**
  - Automated Node.js concurrency harness simulating 50 concurrent requests against a single seat.
  - Headless Playwright test suite validating full user journey from search to ticket print.
  - Multi-stage Dockerfiles for backend and frontend.
  - Production security headers (Helmet), strict CORS origin, and IP rate limiting.
  - `/health/live` and `/health/ready` probes with Winston/Pino JSON logging.
- **Sprint Acceptance Criteria:**
  - Concurrency stress test demonstrates zero double-bookings under concurrent load (`AC-011`).
  - Playwright E2E suite passes green across Chrome, Firefox, and WebKit.
  - Zero critical/high vulnerabilities on `npm audit`.
  - Docker containers start up cleanly and pass health checks.
  - Production Release Candidate tagged (`v1.0.0-rc1`).
