# Technical Task Breakdown

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing  
**Author:** Engineering Lead & Technical Project Manager  
**Status:** Approved Engineering Plan (Stage 4.1)  
**Date:** 2026-11-30  

---

## 1. Engineering Planning & Task Structure

This document breaks down every implementable User Story into actionable technical tasks (`TASK-xxx`) and granular subtasks (`SUBTASK-xxx`).

### Planning & Estimation Notes
> **Provisional Engineering Effort:** Estimates represent ideal engineering hours (h) or days (d) for an individual engineer. These numbers are strictly provisional, subject to sprint team velocity, and do not represent guaranteed completion calendars.

### High-Risk Task Registry
The following tasks carry high architectural or concurrency risks and require senior engineering oversight:
- **`TASK-035` / `TASK-036` (Under US-014):** Concurrency-safe seat hold engine using Prisma transactions and MongoDB unique index.
- **`TASK-038` (Under US-015):** Atomic clean-and-insert implementation for expired holds.
- **`TASK-048` (Under US-019):** Multi-document transactional payment confirmation and ticket issuance.
- **`TASK-051` (Under US-020):** Post-expiration 48-hour refund queue handling and transactional abort.
- **`TASK-082` (Under US-032):** High-concurrency race condition testing harness.

---

## 2. Technical Tasks and Subtasks

### EPIC-001: Project Foundation and Monorepo

#### Story: US-001 — Initialize Monorepo Workspaces & Root Build Orchestration
- **TASK-001: Configure npm Workspaces Root & Directory Skeleton**
  - **Type:** Task | **Parent:** `US-001` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Set up root `package.json` with npm workspaces (`apps/*`, `packages/*`), create `apps/api`, `apps/web`, and `packages/shared` directory skeletons.
  - **SUBTASK-001:** Create root `package.json` and `.gitignore`.
  - **SUBTASK-002:** Create `apps/api`, `apps/web`, and `packages/shared` package descriptors.
- **TASK-002: Establish Shared TypeScript & Linting Configurations**
  - **Type:** Task | **Parent:** `US-001` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Configure base `tsconfig.json`, ESLint rules, and Prettier formatting across all workspace packages.
  - **SUBTASK-003:** Create base `tsconfig.base.json` with strict mode enabled.
  - **SUBTASK-004:** Configure ESLint and Prettier configs for monorepo.

#### Story: US-002 — Configure Prisma MongoDB Provider & Initial Schema
- **TASK-003: Initialize Prisma Client with MongoDB Provider**
  - **Type:** Task | **Parent:** `US-002` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Medium
  - **Description:** Install Prisma CLI in `apps/api`, set up `schema.prisma` with `provider = "mongodb"`, configure `MONGODB_URL` connection to MongoDB Atlas.
  - **SUBTASK-005:** Set up `apps/api/prisma/schema.prisma` with MongoDB datasource.
  - **SUBTASK-006:** Verify `prisma generate` and test connection with `prisma db push`.
- **TASK-004: Create Master Data & Authentication Prisma Models**
  - **Type:** Task | **Parent:** `US-002` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Define models for `User`, `Session`, `Station`, `Train`, `Schedule`, `SeatReservation`, `Booking`, `Payment`, `Ticket`, and `AuditLog`.
  - **SUBTASK-007:** Define indexes and composite unique constraints (`@@unique([tripId, seatNumber])`).
  - **SUBTASK-008:** Run `prisma db push` against Atlas development cluster.

#### Story: US-003 — Establish `@railway/shared` Validation & Envelopes Package
- **TASK-005: Implement API Response & Error Envelopes**
  - **Type:** Task | **Parent:** `US-003` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Implement generic `ApiResponse<T>`, `ApiErrorResponse`, and standard error code constants in `@railway/shared`.
  - **SUBTASK-009:** Write `ApiResponse` and `ApiErrorResponse` TypeScript interfaces.
  - **SUBTASK-010:** Define standard error codes enum (`VALIDATION_ERROR`, `SEAT_ALREADY_RESERVED`, etc.).
- **TASK-006: Define Core Domain Enums & Zod Validation Schemas**
  - **Type:** Task | **Parent:** `US-003` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Define Zod schemas for User Registration, Login, Schedule Search, Seat Selection, Booking Creation, and Payment Simulation.
  - **SUBTASK-011:** Define `RegisterInputSchema` and `LoginInputSchema`.
  - **SUBTASK-012:** Define `SearchSchedulesQuerySchema` and `CreateBookingInputSchema`.

---

### EPIC-002: Authentication and Authorization

#### Story: US-004 — Passenger Registration with Password Hashing & Cookie Session
- **TASK-007: Integrate Better Auth with Express & Prisma Adapter**
  - **Type:** Task | **Parent:** `US-004` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Medium
  - **Description:** Mount Better Auth handler in Express (`toNodeHandler(auth)`), configure Prisma MongoDB adapter, and set up HTTP-only session cookie settings.
  - **SUBTASK-013:** Install `better-auth` in `apps/api`.
  - **SUBTASK-014:** Mount Better Auth middleware before `express.json()`.
- **TASK-008: Implement Registration API Endpoint**
  - **Type:** Task | **Parent:** `US-004` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Implement `POST /api/v1/auth/register`, validate with `RegisterInputSchema`, hash password, create user with role `passenger`, handle email duplicate conflicts (`409`).
  - **SUBTASK-015:** Write controller with Zod validation.
  - **SUBTASK-016:** Add Supertest integration tests for `AC-001`, `AC-002`, `AC-003`.

#### Story: US-005 — User Authentication & Session Lifecycle Management
- **TASK-009: Implement Login, Session Verification & Logout Endpoints**
  - **Type:** Task | **Parent:** `US-005` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Implement `POST /api/v1/auth/login`, `GET /api/v1/auth/session`, and `POST /api/v1/auth/logout` endpoints with secure cookie management.
  - **SUBTASK-017:** Implement login credential verification and session cookie attachment.
  - **SUBTASK-018:** Implement session verification and cookie clearing on logout.
  - **SUBTASK-019:** Add Supertest integration tests for `AC-004` and `AC-005`.

#### Story: US-006 — RBAC Middleware for Operator and Admin Endpoints
- **TASK-010: Implement `requireAuth` and `requireRole` Middleware**
  - **Type:** Task | **Parent:** `US-006` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Implement Express middleware extracting session token from cookie, validating via Better Auth, populating `req.user`, and enforcing role access.
  - **SUBTASK-020:** Write `requireAuth` middleware and augment `Express.Request` type with `user`.
  - **SUBTASK-021:** Write `requireRole(['operator', 'admin'])` guard returning `403 Forbidden`.
  - **SUBTASK-022:** Write unit tests for middleware permission matrix.

#### Story: US-007 — Next.js Auth Pages, Navbar Session State & Route Middleware
- **TASK-011: Build Frontend Registration and Login Pages**
  - **Type:** Task | **Parent:** `US-007` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Create `/register` and `/login` pages using Tailwind, shadcn/ui form controls, React Hook Form, and `@railway/shared` Zod schemas.
  - **SUBTASK-023:** Build Registration form with client-side field validation.
  - **SUBTASK-024:** Build Login form with error alert display.
- **TASK-012: Build Session Context & Next.js Route Protection**
  - **Type:** Task | **Parent:** `US-007` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Create React auth provider, update Navbar with user profile/logout actions, and configure `middleware.ts` for route redirects.
  - **SUBTASK-025:** Implement `AuthProvider` with session query hook.
  - **SUBTASK-026:** Configure Next.js edge middleware protecting authenticated routes.

---

### EPIC-003: Railway Master Data

#### Story: US-008 — Administrative Station Catalog Management
- **TASK-013: Implement Station Master CRUD API**
  - **Type:** Task | **Parent:** `US-008` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Create Express controller and service for Stations (`POST`, `GET`, `PUT /api/v1/admin/stations`) with code uniqueness checks.
  - **SUBTASK-027:** Implement station repository and duplicate code check (`AC-026`).
  - **SUBTASK-028:** Implement station listing with pagination and search.
- **TASK-014: Seed Bangladesh Railway Master Stations**
  - **Type:** Task | **Parent:** `US-008` | **Priority:** Medium | **Status:** Ready
  - **Estimated Effort:** 2h (Provisional) | **Risk:** Low
  - **Description:** Write seed script populating Dhaka (Kamalapur, Airport), Chattogram, Sylhet, and Rajshahi stations.

#### Story: US-009 — Train Profile Creation with Deterministic 100-Seat Seeding
- **TASK-015: Implement Train Management API with 100-Seat Configuration**
  - **Type:** Task | **Parent:** `US-009` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Implement `POST /api/v1/admin/trains` creating train profile and initializing 100 seat records (1 to 100).
  - **SUBTASK-029:** Create train record with unique train number (`701`).
  - **SUBTASK-030:** Seed 100 seat definitions (Seats 1..100) in database.

---

### EPIC-004: Train Search and Schedule Management

#### Story: US-010 — Route Definition & Operational Schedule Creation
- **TASK-016: Implement Route Management API**
  - **Type:** Task | **Parent:** `US-010` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Create route endpoints connecting origin and destination stations.
- **TASK-017: Implement Schedule Creation with Overlap Detection**
  - **Type:** Task | **Parent:** `US-010` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Medium
  - **Description:** Implement `POST /api/v1/admin/schedules`, validate arrival > departure, detect overlapping train assignments (`AC-027`).
  - **SUBTASK-031:** Write schedule overlap query matching train ID and overlapping time window.
  - **SUBTASK-032:** Add integration test for schedule overlap rejection (`409 Conflict`).

#### Story: US-011 — Train Search by Origin, Destination & Journey Date
- **TASK-018: Implement Schedule Search Engine with Availability Aggregation**
  - **Type:** Task | **Parent:** `US-011` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Medium
  - **Description:** Implement `GET /api/v1/schedules/search`, aggregate real-time available seats (`100 - (active holds + confirmed)`), ensure $P_{95} \le 300\text{ ms}$.
  - **SUBTASK-033:** Write MongoDB aggregation counting active holds and confirmed bookings.
  - **SUBTASK-034:** Add Supertest tests for `AC-006`, `AC-007`, `AC-008`.
- **TASK-019: Build Frontend Train Search & Results Page**
  - **Type:** Task | **Parent:** `US-011` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Build search bar with station dropdowns and datepicker; build search results list with train cards, duration, and seat availability badges.
  - **SUBTASK-035:** Implement station autocomplete and date picker components.
  - **SUBTASK-036:** Implement train card with "Select Seats" action and zero-state view.

#### Story: US-012 — Real-Time Delay and Status Updates by Operator
- **TASK-020: Implement Operator Schedule Status Update API**
  - **Type:** Task | **Parent:** `US-012` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Implement `PATCH /api/v1/operator/schedules/:id/status`, validate delay minutes $\ge 0$, record audit log entry (`AC-023`, `AC-024`).

---

### EPIC-005: Seat Availability and Reservation

#### Story: US-013 — Interactive Visual 20x5 Seat Map with Real-Time Statuses
- **TASK-021: Implement Seat Availability Query API**
  - **Type:** Task | **Parent:** `US-013` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Medium
  - **Description:** Implement `GET /api/v1/schedules/:id/seats`, dynamically evaluate hold expiration (`expiresAt <= NOW()`), return 100 seat states (`AC-009`).
  - **SUBTASK-037:** Query `seat_reservations` for schedule run.
  - **SUBTASK-038:** Map reservations to 100 seats, treating expired holds as `AVAILABLE`.
- **TASK-022: Build Frontend 20x5 Interactive Seat Grid**
  - **Type:** Task | **Parent:** `US-013` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Build visual 20-row $\times$ 5-seat grid with color-coded states (`AVAILABLE`, `HELD`, `BOOKED`, `SELECTED`), multi-seat selection, and dynamic total fare tally.
  - **SUBTASK-039:** Implement seat button component with keyboard navigation and tooltips.
  - **SUBTASK-040:** Implement multi-seat selection state and checkout summary pane.

#### Story: US-014 — Atomic 10-Minute Seat Hold Creation with Unique Constraint
- **TASK-023: Implement Concurrency-Safe Seat Hold Transaction (HIGH RISK)**
  - **Type:** Task | **Parent:** `US-014` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 12h (Provisional) | **Risk:** **High**
  - **Description:** Implement `POST /api/v1/bookings` inside `prisma.$transaction`. Insert records into `seat_reservations` with `status: 'HELD'` and `expiresAt: NOW + 10m`. Create `booking` in `PENDING` state.
  - **SUBTASK-041:** Configure Prisma multi-document transaction for booking and reservation inserts.
  - **SUBTASK-042:** Intercept Prisma `P2002` / MongoDB `E11000` unique index violations and map to `409 Conflict` (`SEAT_ALREADY_RESERVED`).
  - **SUBTASK-043:** Write integration tests verifying atomic commit and rollback on collision.

#### Story: US-015 — Atomic Clean-and-Insert Pattern for Expired Holds (ADR-008)
- **TASK-024: Implement Clean-and-Insert Hold Replacement (HIGH RISK)**
  - **Type:** Task | **Parent:** `US-015` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** **High**
  - **Description:** Within hold transaction, conditionally delete expired holds matching `{ tripId, seatNumber, status: 'HELD', expiresAt: { $lte: NOW } }` before inserting new hold record (`AC-012`).
  - **SUBTASK-044:** Add conditional delete query to hold transaction before insert.
  - **SUBTASK-045:** Add test asserting passenger Y can hold seat expired by passenger X.

---

### EPIC-006: Booking Management

#### Story: US-016 — Booking State Machine Management
- **TASK-025: Implement Booking Domain Aggregate & Repository**
  - **Type:** Task | **Parent:** `US-016` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Implement booking repository managing `PENDING`, `CONFIRMED`, and `EXPIRED` status transitions and passenger data associations.

#### Story: US-017 — Passenger Details Capture & Synchronized 10-Minute Countdown
- **TASK-026: Build Checkout Page & Synchronized 10-Minute Timer**
  - **Type:** Task | **Parent:** `US-017` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Build `/checkout` page with passenger name/age inputs per seat; implement animated countdown timer synchronizing against `expiresAt`.
  - **SUBTASK-046:** Implement passenger input fields with React Hook Form.
  - **SUBTASK-047:** Implement `useCountdown` hook calculating exact seconds to `expiresAt`.
  - **SUBTASK-048:** Handle timer expiration on client: display expiration alert and disable payment.

---

### EPIC-007: Simulated Payment

#### Story: US-018 — Simulated Payment Adapter with Deterministic Outcomes
- **TASK-027: Implement Simulated Payment Gateway Service**
  - **Type:** Task | **Parent:** `US-018` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Medium
  - **Description:** Implement `POST /api/v1/payments/simulate`, support `outcome: 'SUCCESS'` and `outcome: 'FAIL'`, simulate network latency, enforce idempotency keys.
  - **SUBTASK-049:** Implement `PaymentGatewayService` mock adapter.
  - **SUBTASK-050:** Implement idempotency key cache check.

#### Story: US-019 — Atomic Confirmation of Booking and Seats upon Payment Success
- **TASK-028: Implement Transactional Confirmation & Ticket Generation (HIGH RISK)**
  - **Type:** Task | **Parent:** `US-019` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 10h (Provisional) | **Risk:** **High**
  - **Description:** Inside transaction: verify `NOW() < expiresAt`, transition booking to `CONFIRMED`, transition seat holds to `BOOKED` (clearing `expiresAt`), record payment success, generate PNR and ticket (`AC-014`).
  - **SUBTASK-051:** Write confirmation transaction updating booking, reservations, and payment.
  - **SUBTASK-052:** Integrate PNR generation and ticket persistence.

#### Story: US-020 — Handle Payment on Expired Hold with Mandatory 48-Hour Refund Notice
- **TASK-029: Implement Expired Hold Payment Rejection & Refund Queuing (HIGH RISK)**
  - **Type:** Task | **Parent:** `US-020` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** **High**
  - **Description:** When `NOW() >= expiresAt`: abort confirmation, transition booking to `EXPIRED`, create `REFUND_PENDING` payment record, return `422 Unprocessable Entity` with exact message (`AC-015`).
  - **SUBTASK-053:** Implement expiration check in payment controller.
  - **SUBTASK-054:** Insert `REFUND_PENDING` record with refund due date (`NOW + 48h`).
  - **SUBTASK-055:** Return exact notification: *"Ticket is not available anymore. Your money will be refunded in 48 hours."*
- **TASK-030: Build Frontend 48-Hour Refund Alert Banner**
  - **Type:** Task | **Parent:** `US-020` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Build alert banner component on checkout page displaying the exact 48-hour refund message and a "Search Alternative Trains" CTA button.

---

### EPIC-008: Ticket Generation

#### Story: US-021 — Unique PNR Generation & Digital Ticket Record Creation
- **TASK-031: Implement Collision-Resistant PNR Generator**
  - **Type:** Task | **Parent:** `US-021` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Implement `generatePnr()` creating 8-character uppercase alphanumeric code (`BK-XXXXXX`) with uniqueness collision verification.

#### Story: US-022 — Digital E-Ticket UI with QR Code & Printable CSS Layout
- **TASK-032: Build Digital E-Ticket Page & Printable Layout**
  - **Type:** Task | **Parent:** `US-022` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Implement `/tickets/:id` page with QR code (using `qrcode.react`), trip details, seat numbers, fare breakdown, and CSS print stylesheet (`AC-018`).
  - **SUBTASK-056:** Implement ticket card layout with QR code renderer.
  - **SUBTASK-057:** Configure `@media print` CSS for clean 1-page PDF export.
  - **SUBTASK-058:** Enforce IDOR scoping: user can only view their own ticket (`AC-019`).

---

### EPIC-009: Passenger Dashboard

#### Story: US-023 — Passenger Bookings Dashboard (Upcoming vs. Past Journeys)
- **TASK-033: Implement Passenger "My Bookings" API & UI**
  - **Type:** Task | **Parent:** `US-023` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Implement `GET /api/v1/bookings/my-bookings` scoped by `userId: req.user.id`; build `/my-bookings` dashboard with Upcoming and Past journey tabs (`AC-017`).

#### Story: US-024 — Read-Only Cancellation Terms & Non-Refundable Notice
- **TASK-034: Build Terms of Carriage & Cancellation Policy Modal**
  - **Type:** Task | **Parent:** `US-024` | **Priority:** Medium | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Add disabled cancel button with modal explaining MVP non-refundable terms; ensure backend rejects cancellation attempts with `400 Bad Request` (`AC-020`).

---

### EPIC-010: Operator Dashboard

#### Story: US-025 — Operator Operational Dashboard for Daily Schedules
- **TASK-035: Implement Operator Dashboard API & UI**
  - **Type:** Task | **Parent:** `US-025` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Implement `GET /api/v1/operator/dashboard` returning today's schedules with real-time occupancy counts; build `/operator/dashboard` UI table.

#### Story: US-026 — Passenger Manifest Ordered by Seat with CSV Export
- **TASK-036: Implement Passenger Manifest API & Export UI**
  - **Type:** Task | **Parent:** `US-026` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Implement `GET /api/v1/operator/schedules/:id/manifest` returning confirmed passengers ordered by seat number 1 to 100; build manifest table with CSV export (`AC-021`, `AC-022`).

#### Story: US-027 — Operational Status Console with Audit Logging
- **TASK-037: Build Operator Delay Update Modal & Audit Logger**
  - **Type:** Task | **Parent:** `US-027` | **Priority:** Medium | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Build modal allowing operator to input delay minutes and status; persists changes and logs record in `audit_logs` (`AC-023`).

---

### EPIC-011: Admin Dashboard

#### Story: US-028 — Unified Admin Console for Railway Master Catalogs
- **TASK-038: Build Admin Portals for Stations, Trains, and Schedules**
  - **Type:** Task | **Parent:** `US-028` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 10h (Provisional) | **Risk:** Low
  - **Description:** Build `/admin/stations`, `/admin/trains`, and `/admin/schedules` management tables with CRUD modals.

#### Story: US-029 — User Management Table with Role Promotion and Guardrails
- **TASK-039: Implement User Governance API & Admin UI**
  - **Type:** Task | **Parent:** `US-029` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Medium
  - **Description:** Implement `PATCH /api/v1/admin/users/:id/role`, build user management table with role selection, enforce single-admin demotion block (`AC-028`, `AC-029`).

#### Story: US-030 — Operational Booking Monitor & Refund Queue Reconciliation
- **TASK-040: Implement Admin Booking Monitor & 48-Hour Refund Queue**
  - **Type:** Task | **Parent:** `US-030` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Medium
  - **Description:** Implement `GET /api/v1/admin/payments` filterable by `status=REFUND_PENDING`; build `/admin/payments` UI displaying refund SLA countdown and "Mark Processed" button (`AC-030`).

---

### EPIC-012: Testing and Quality Assurance

#### Story: US-031 — Automated Unit Testing for Shared Schemas & Domain Logic
- **TASK-041: Author Comprehensive Unit Test Suite**
  - **Type:** Task | **Parent:** `US-031` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 8h (Provisional) | **Risk:** Low
  - **Description:** Write Vitest unit tests covering `@railway/shared` schemas, availability calculation formulas, and time utilities ($\ge 80\%$ coverage).

#### Story: US-032 — Stress Test Suite for Concurrent Seat Holds & Collisions
- **TASK-042: Author High-Concurrency Race Condition Test Suite (HIGH RISK)**
  - **Type:** Task | **Parent:** `US-032` | **Priority:** Critical | **Status:** Ready
  - **Estimated Effort:** 12h (Provisional) | **Risk:** **High**
  - **Description:** Write automated Node.js test script using `Promise.all` launching 50 concurrent hold requests for the same seat; verify 1 success and 49 conflict responses (`AC-011`).

#### Story: US-033 — End-to-End Test Suite for Search $\rightarrow$ Hold $\rightarrow$ Pay $\rightarrow$ Ticket Journey
- **TASK-043: Author Playwright E2E User Journey Test**
  - **Type:** Task | **Parent:** `US-033` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 10h (Provisional) | **Risk:** Medium
  - **Description:** Configure Playwright test automating full user flow: search train $\rightarrow$ pick seat $\rightarrow$ enter names $\rightarrow$ simulated payment $\rightarrow$ view ticket.

---

### EPIC-013: Deployment and Production Readiness

#### Story: US-034 — Dockerfiles & Environment Variable Validation
- **TASK-044: Create Multi-Stage Dockerfiles & Startup Validation**
  - **Type:** Task | **Parent:** `US-034` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 6h (Provisional) | **Risk:** Low
  - **Description:** Write optimized production Dockerfiles for `apps/api` and `apps/web`; add Zod environment variable validator on server start.

#### Story: US-035 — Liveness/Readiness Probes & Structured Logging
- **TASK-045: Implement Health Endpoints & Structured JSON Logger**
  - **Type:** Task | **Parent:** `US-035` | **Priority:** Medium | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Implement `/health/live` and `/health/ready` checking MongoDB Atlas ping; configure Pino logger with request ID tracing.

#### Story: US-036 — Security Headers, CORS Whitelist & Rate Limiting Middleware
- **TASK-046: Configure Helmet, CORS, and Express Rate Limiting**
  - **Type:** Task | **Parent:** `US-036` | **Priority:** High | **Status:** Ready
  - **Estimated Effort:** 4h (Provisional) | **Risk:** Low
  - **Description:** Configure Helmet security headers, strict CORS origin checks, and IP rate limiting on `/api/v1/auth/*` and `/api/v1/bookings`.
