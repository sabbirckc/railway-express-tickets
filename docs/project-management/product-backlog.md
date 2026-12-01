# Product Backlog

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing  
**Author:** Technical Product Owner & Engineering Lead  
**Status:** Approved Backlog (Stage 4.1)  
**Date:** 2026-11-30  

---

## 1. Backlog Overview & Estimation Baseline

This product backlog captures all user stories required to deliver the approved Railway Express Ticket Booking System MVP.

### Estimation & Planning Disclaimers
> **Provisional Estimation Notice:** All Story Point (SP) estimates in this backlog follow the Fibonacci sequence ($1, 2, 3, 5, 8, 13$) and represent relative complexity, architectural risk, and implementation effort. These estimates are **strictly provisional** as active engineering team size, seniority distribution, and sprint velocity have not yet been established. No estimate constitutes a guaranteed delivery date.

### Priority Classifications
- **Critical:** Blocking core functionality, concurrency engine, database constraints, or essential security. Must be delivered in early sprints.
- **High:** Core business flows (search, seat selection, checkout, manifest, master data).
- **Medium:** Operational reporting, profile management, delay announcements, audit logging.
- **Low:** Non-blocking polish, receipt downloading aesthetics, advanced filters.

---

## 2. Product Backlog Items (User Stories)

### EPIC-001: Project Foundation and Monorepo

#### US-001: Monorepo Workspace Initialization & Shared Toolchain
- **ID:** `US-001`
- **Title:** Initialize Monorepo Workspaces & Root Build Orchestration
- **Description:** As a developer, I want a clean npm workspaces monorepo structure, so that backend, frontend, and shared packages share dependencies and build configs cleanly.
- **Type:** User Story
- **Epic:** `EPIC-001`
- **Parent Feature:** `FEAT-001`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** None
- **Related Use Cases:** System Foundation
- **Related Acceptance Criteria:** Gate 1 (DoD)
- **Estimated Effort:** 3 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Root `package.json` with npm workspaces configured (`apps/*`, `packages/*`), TypeScript `tsconfig.json` paths aligned, ESLint and Prettier passing, build scripts verified.

#### US-002: Prisma MongoDB Schema Baseline & Atlas Connectivity
- **ID:** `US-002`
- **Title:** Configure Prisma MongoDB Provider & Initial Schema
- **Description:** As a backend engineer, I want Prisma configured with the MongoDB provider and Atlas connection string, so that application models can be managed and deployed via `prisma db push`.
- **Type:** User Story
- **Epic:** `EPIC-001`
- **Parent Feature:** `FEAT-002`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-001`
- **Related Use Cases:** Master Data & Database Foundation
- **Related Acceptance Criteria:** Gate 1, Gate 5 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Medium (Atlas Replica Set connectivity verification)
- **Definition of Done:** `schema.prisma` configured with `provider = "mongodb"`, ObjectId mappings, `prisma generate` succeeding, `db push` creating indexes on Atlas cluster.

#### US-003: Shared Contracts, Zod Schemas & API Envelopes
- **ID:** `US-003`
- **Title:** Establish `@railway/shared` Validation & Envelopes Package
- **Description:** As a full-stack engineer, I want a shared package containing Zod schemas, TypeScript types, and standardized response envelopes, so that backend and frontend share a single source of truth.
- **Type:** User Story
- **Epic:** `EPIC-001`
- **Parent Feature:** `FEAT-003`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-001`
- **Related Use Cases:** All Use Cases
- **Related Acceptance Criteria:** Gate 2, Gate 3 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `@railway/shared` exporting common DTOs, Zod validators, error codes, and ApiResponse envelopes; build script compiling types without error.

---

### EPIC-002: Authentication and Authorization

#### US-004: Passenger Account Registration
- **ID:** `US-004`
- **Title:** Passenger Registration with Password Hashing & Cookie Session
- **Description:** As a guest passenger, I want to register a personal account with my name, email, phone number, and password, so that I can hold seats and book tickets.
- **Type:** User Story
- **Epic:** `EPIC-002`
- **Parent Feature:** `FEAT-004`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-002`, `US-003`
- **Related Use Cases:** `UC-001`
- **Related Acceptance Criteria:** `AC-001`, `AC-002`, `AC-003`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (Better Auth MongoDB adapter integration)
- **Definition of Done:** `POST /api/v1/auth/register` validates input with Zod, hashes password, saves user with role `passenger`, issues HTTP-only cookie, handles duplicate email conflicts (`409`), integration tests pass.

#### US-005: User Login, Session Retrieval & Logout
- **ID:** `US-005`
- **Title:** User Authentication & Session Lifecycle Management
- **Description:** As a registered user (passenger, operator, admin), I want to log in using my credentials and maintain a secure session, so that I can access authorized resources.
- **Type:** User Story
- **Epic:** `EPIC-002`
- **Parent Feature:** `FEAT-004`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-004`
- **Related Use Cases:** `UC-002`
- **Related Acceptance Criteria:** `AC-004`, `AC-005`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `POST /api/v1/auth/login`, `GET /api/v1/auth/session`, and `POST /api/v1/auth/logout` endpoints implemented; HTTP-only cookie lifecycle tested; invalid credentials return `401`.

#### US-006: Role-Based Access Control (RBAC) & Route Guards
- **ID:** `US-006`
- **Title:** RBAC Middleware for Operator and Admin Endpoints
- **Description:** As a security engineer, I want Express middleware to enforce role permissions (`passenger`, `operator`, `admin`), so that unauthorized users cannot access restricted operational or admin functions.
- **Type:** User Story
- **Epic:** `EPIC-002`
- **Parent Feature:** `FEAT-005`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-005`
- **Related Use Cases:** `UC-013`, `UC-016`, `UC-018`
- **Related Acceptance Criteria:** `AC-022`, Gate 4 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `requireAuth()` and `requireRole(role)` middleware implemented; unauthorized requests return `401` or `403`; unit and integration tests verify role matrix.

#### US-007: Frontend Authentication Flow & Protected Routes
- **ID:** `US-007`
- **Title:** Next.js Auth Pages, Navbar Session State & Route Middleware
- **Description:** As a user, I want intuitive login and registration pages with form validation, and automatic session reflection in the navigation bar, so that I can manage my auth state seamlessly.
- **Type:** User Story
- **Epic:** `EPIC-002`
- **Parent Feature:** `FEAT-006`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-005`, `US-006`
- **Related Use Cases:** `UC-001`, `UC-002`
- **Related Acceptance Criteria:** `AC-001`, `AC-004`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `/login` and `/register` pages styled with Tailwind and React Hook Form + Zod; Next.js middleware protecting `/my-bookings`, `/operator/*`, and `/admin/*`.

---

### EPIC-003: Railway Master Data

#### US-008: Station Master Catalog CRUD
- **ID:** `US-008`
- **Title:** Administrative Station Catalog Management
- **Description:** As an administrator, I want to create, update, and list railway stations with unique station codes, so that stations can be assigned to routes and schedules.
- **Type:** User Story
- **Epic:** `EPIC-003`
- **Parent Feature:** `FEAT-007`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-006`
- **Related Use Cases:** `UC-018`
- **Related Acceptance Criteria:** `AC-025`, `AC-026`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `POST`, `GET`, `PUT /api/v1/admin/stations` implemented; duplicate station code returns `409 Conflict`; integration tests passing.

#### US-009: Train Profile Management & 100-Seat Uniform Topology
- **ID:** `US-009`
- **Title:** Train Profile Creation with Deterministic 100-Seat Seeding
- **Description:** As an administrator, I want to define train profiles (Train Number, Name) configured with exactly 100 uniform seats, so that consistent seat layouts are available for scheduling.
- **Type:** User Story
- **Epic:** `EPIC-003`
- **Parent Feature:** `FEAT-008`, `FEAT-009`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-006`
- **Related Use Cases:** `UC-019`, `UC-020`
- **Related Acceptance Criteria:** `AC-025`, Gate 1 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Train profile endpoint creates train and initializes 100 seat records (1 to 100); uniqueness on train number enforced.

---

### EPIC-004: Train Search and Schedule Management

#### US-010: Route and Schedule Management
- **ID:** `US-010`
- **Title:** Route Definition & Operational Schedule Creation
- **Description:** As an administrator, I want to define point-to-point routes and schedule dated train runs with departure/arrival times and base fare, so that passengers can find bookable trains.
- **Type:** User Story
- **Epic:** `EPIC-004`
- **Parent Feature:** `FEAT-010`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-008`, `US-009`
- **Related Use Cases:** `UC-021`, `UC-022`
- **Related Acceptance Criteria:** `AC-027`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (Train scheduling overlap detection)
- **Definition of Done:** Admin route & schedule CRUD endpoints implemented; detects and rejects overlapping train schedule assignments with `409 Conflict`.

#### US-011: Public Train Search & Schedule Discovery
- **ID:** `US-011`
- **Title:** Train Search by Origin, Destination & Journey Date
- **Description:** As a passenger, I want to search for trains between two stations on a specific date, so that I can compare departure times, fares, and available seat counts.
- **Type:** User Story
- **Epic:** `EPIC-004`
- **Parent Feature:** `FEAT-011`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-010`
- **Related Use Cases:** `UC-003`, `UC-004`
- **Related Acceptance Criteria:** `AC-006`, `AC-007`, `AC-008`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (Search latency and real-time seat aggregation)
- **Definition of Done:** `GET /api/v1/schedules/search` responds with $P_{95} \le 300\text{ ms}$; calculates available seats accurately (`100 - (active holds + confirmed)`); handles zero results gracefully.

#### US-012: Operational Schedule Delay Updates
- **ID:** `US-012`
- **Title:** Real-Time Delay and Status Updates by Operator
- **Description:** As an operator, I want to update train operational status (`ON_TIME`, `DELAYED`, `DEPARTED`, `ARRIVED`) and delay minutes, so that passengers see accurate departure timing.
- **Type:** User Story
- **Epic:** `EPIC-004`
- **Parent Feature:** `FEAT-012`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-006`, `US-010`
- **Related Use Cases:** `UC-017`
- **Related Acceptance Criteria:** `AC-023`, `AC-024`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `PATCH /api/v1/operator/schedules/:id/status` updates status, logs audit trail with operator ID, prevents negative delay minutes.

---

### EPIC-005: Seat Availability and Reservation

#### US-013: Visual 100-Seat Availability Map
- **ID:** `US-013`
- **Title:** Interactive Visual 20x5 Seat Map with Real-Time Statuses
- **Description:** As a passenger, I want to view an interactive visual map of all 100 seats indicating `AVAILABLE`, `HELD`, and `BOOKED` states, so that I can choose my preferred seats.
- **Type:** User Story
- **Epic:** `EPIC-005`
- **Parent Feature:** `FEAT-013`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-011`
- **Related Use Cases:** `UC-005`, `UC-006`
- **Related Acceptance Criteria:** `AC-009`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (On-demand expiration evaluation in seat query)
- **Definition of Done:** `GET /api/v1/schedules/:id/seats` returns 100 seat objects; visual 20x5 grid renders in Next.js with high-contrast state styling and multi-seat selection.

#### US-014: High-Concurrency Atomic Seat Hold Engine
- **ID:** `US-014`
- **Title:** Atomic 10-Minute Seat Hold Creation with Unique Constraint
- **Description:** As a passenger, I want to hold my selected seats for 10 minutes while I complete checkout, with guaranteed protection against other passengers grabbing the same seats.
- **Type:** User Story
- **Epic:** `EPIC-005`
- **Parent Feature:** `FEAT-014`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-013`
- **Related Use Cases:** `UC-007`
- **Related Acceptance Criteria:** `AC-010`, `AC-011`, `AC-013`
- **Estimated Effort:** 13 Story Points (Provisional)
- **Risk Level:** **High** (Core concurrency risk: multi-document transactions & collision handling)
- **Definition of Done:** `POST /api/v1/bookings` acquires hold inside `prisma.$transaction`; composite unique index `@@unique([tripId, seatNumber])` prevents race conditions; concurrent collisions return `409 Conflict` with `SEAT_ALREADY_RESERVED`.

#### US-015: Expired Hold Replacement via Atomic Clean-and-Insert
- **ID:** `US-015`
- **Title:** Atomic Clean-and-Insert Pattern for Expired Holds (ADR-008)
- **Description:** As a passenger, I want to reserve a seat whose previous temporary hold has expired, without being falsely blocked by stale database records.
- **Type:** User Story
- **Epic:** `EPIC-005`
- **Parent Feature:** `FEAT-015`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-014`
- **Related Use Cases:** `UC-005`, `UC-007`
- **Related Acceptance Criteria:** `AC-009`, `AC-012`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** **High** (MongoDB transaction race conditions during clean-and-insert)
- **Definition of Done:** Hold acquisition transaction conditionally cleans expired holds (`status == 'HELD' && expiresAt <= NOW()`) before inserting new hold; automated test verifies expired seat is re-bookable.

---

### EPIC-006: Booking Management

#### US-016: Booking Aggregate & State Transitions
- **ID:** `US-016`
- **Title:** Booking State Machine Management (`PENDING`, `CONFIRMED`, `EXPIRED`)
- **Description:** As a system, I want an immutable state machine governing booking lifecycles, so that bookings transition cleanly from pending hold to confirmation or expiration.
- **Type:** User Story
- **Epic:** `EPIC-006`
- **Parent Feature:** `FEAT-016`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-014`
- **Related Use Cases:** `UC-007`, `UC-008`, `UC-009`
- **Related Acceptance Criteria:** `AC-010`, `AC-014`, `AC-015`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Booking transitions adhere strictly to `BR-001` through `BR-004`; invalid transitions rejected with domain errors.

#### US-017: Checkout Flow, Passenger Details & Live Timer
- **ID:** `US-017`
- **Title:** Passenger Details Capture & Synchronized 10-Minute Countdown
- **Description:** As a passenger with held seats, I want to enter passenger names and ages and see an active 10-minute timer, so that I know exactly how much time I have to pay.
- **Type:** User Story
- **Epic:** `EPIC-006`
- **Parent Feature:** `FEAT-017`, `FEAT-018`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-014`, `US-016`
- **Related Use Cases:** `UC-007`, `UC-008`
- **Related Acceptance Criteria:** `AC-010`, Gate 7 (DoD)
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Checkout page renders passenger input form per seat; synchronized timer counts down to `expiresAt`; disables payment when timer expires.

---

### EPIC-007: Simulated Payment

#### US-018: Simulated Payment Gateway Integration
- **ID:** `US-018`
- **Title:** Simulated Payment Adapter with Deterministic Outcomes
- **Description:** As a passenger during checkout, I want to select a simulated payment method and test outcome (`SUCCESS` or `FAIL`), so that I can test booking confirmation or failure.
- **Type:** User Story
- **Epic:** `EPIC-007`
- **Parent Feature:** `FEAT-019`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-016`, `US-017`
- **Related Use Cases:** `UC-008`
- **Related Acceptance Criteria:** `AC-014`, `AC-016`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (Idempotency and transaction isolation)
- **Definition of Done:** `POST /api/v1/payments/simulate` validates idempotency; simulates gateway latency; returns transaction reference and outcome.

#### US-019: Transactional Payment Confirmation & Seat Finalization
- **ID:** `US-019`
- **Title:** Atomic Confirmation of Booking and Seats upon Payment Success
- **Description:** As a system, I want to atomically transition the booking to `CONFIRMED` and seats from `HELD` to `BOOKED` inside a database transaction, so that confirmation is completely atomic.
- **Type:** User Story
- **Epic:** `EPIC-007`
- **Parent Feature:** `FEAT-020`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-018`
- **Related Use Cases:** `UC-008`, `UC-009`
- **Related Acceptance Criteria:** `AC-014`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** **High** (Multi-document transaction confirming payment, booking, seats, and ticket)
- **Definition of Done:** Executes in `prisma.$transaction`; validates `NOW() < expiresAt`; updates booking to `CONFIRMED`; updates seat reservations to `BOOKED`; creates ticket; returns `200 OK`.

#### US-020: Post-Expiration Payment Rejection & 48-Hour Refund SLA
- **ID:** `US-020`
- **Title:** Handle Payment on Expired Hold with Mandatory 48-Hour Refund Notice
- **Description:** As a passenger whose payment completed after the 10-minute hold expired, I want clear notice of ticket unavailability and reassurance of a 48-hour refund, so that I know my money is safe.
- **Type:** User Story
- **Epic:** `EPIC-007`
- **Parent Feature:** `FEAT-021`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-018`, `US-019`
- **Related Use Cases:** `UC-008`
- **Related Acceptance Criteria:** `AC-015`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** **High** (Edge condition handling and financial refund queue recording)
- **Definition of Done:** Backend detects `NOW() >= expiresAt`; transitions booking to `EXPIRED`; creates `REFUND_PENDING` payment record; responds with `422 Unprocessable Entity` (`SEAT_UNAVAILABLE_REFUND_PENDING`); UI displays exact message: *"Ticket is not available anymore. Your money will be refunded in 48 hours."* with alternative search CTA.

---

### EPIC-008: Ticket Generation

#### US-021: Unique PNR Locator & Ticket Issuance Service
- **ID:** `US-021`
- **Title:** Unique PNR Generation & Digital Ticket Record Creation
- **Description:** As a system, I want to generate a unique, non-colliding PNR locator (e.g. `BK-8B39F1`) upon confirmation, so that the passenger has an official proof of travel reference.
- **Type:** User Story
- **Epic:** `EPIC-008`
- **Parent Feature:** `FEAT-022`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-019`
- **Related Use Cases:** `UC-009`, `UC-011`
- **Related Acceptance Criteria:** `AC-018`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** PNR generator produces uppercase alphanumeric string with collision check; creates ticket record linked to booking and passenger seats.

#### US-022: Responsive Digital E-Ticket & Printable Receipt
- **ID:** `US-022`
- **Title:** Digital E-Ticket UI with QR Code & Printable CSS Layout
- **Description:** As a passenger, I want to view and print my official e-ticket with trip details, passenger names, seats, and a QR code, so that I can present it during travel inspection.
- **Type:** User Story
- **Epic:** `EPIC-008`
- **Parent Feature:** `FEAT-023`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-021`
- **Related Use Cases:** `UC-011`
- **Related Acceptance Criteria:** `AC-018`, `AC-019`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `/tickets/:id` renders responsive ticket with QR code; print stylesheet formats clean 1-page paper receipt; IDOR protection prevents unauthorized access (`AC-019`).

---

### EPIC-009: Passenger Dashboard

#### US-023: "My Bookings" History & Journey Filter
- **ID:** `US-023`
- **Title:** Passenger Bookings Dashboard (Upcoming vs. Past Journeys)
- **Description:** As a passenger, I want to view my booking history categorized into upcoming and past journeys, so that I can easily find and open my active tickets.
- **Type:** User Story
- **Epic:** `EPIC-009`
- **Parent Feature:** `FEAT-024`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-019`, `US-022`
- **Related Use Cases:** `UC-010`
- **Related Acceptance Criteria:** `AC-017`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `/my-bookings` queries bookings scoped by `userId: req.user.id`; displays booking cards with status badges and "View Ticket" buttons.

#### US-024: MVP Cancellation Policy Notification Modal
- **ID:** `US-024`
- **Title:** Read-Only Cancellation Terms & Non-Refundable Notice
- **Description:** As a passenger inspecting cancellation options, I want to clearly read the MVP terms of carriage stating that ticket purchases are final, so that policies are transparent.
- **Type:** User Story
- **Epic:** `EPIC-009`
- **Parent Feature:** `FEAT-025`
- **Priority:** Medium
- **Status:** Ready
- **Dependencies:** `US-023`
- **Related Use Cases:** `UC-012`
- **Related Acceptance Criteria:** `AC-020`
- **Estimated Effort:** 3 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Booking detail page displays disabled cancel button with tooltip/modal explaining: *"All ticket purchases are final and non-refundable per Railway Express MVP Terms."*; API rejects cancel requests with `400 Bad Request` (`CANCELLATION_NOT_PERMITTED`).

---

### EPIC-010: Operator Dashboard

#### US-025: Operator Daily Schedule & Train Occupancy View
- **ID:** `US-025`
- **Title:** Operator Operational Dashboard for Daily Schedules
- **Description:** As an operator, I want to see all train schedules operating today with live seat occupancy rates, so that I can monitor daily departures.
- **Type:** User Story
- **Epic:** `EPIC-010`
- **Parent Feature:** `FEAT-026`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-006`, `US-011`
- **Related Use Cases:** `UC-013`, `UC-014`, `UC-015`
- **Related Acceptance Criteria:** `AC-021`, Gate 4 (DoD)
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `/operator/dashboard` accessible only to `operator` and `admin` roles; displays schedule table with departure time, train name, occupancy (e.g. `84/100`), and status.

#### US-026: Passenger Manifest Inspection & CSV Export
- **ID:** `US-026`
- **Title:** Passenger Manifest Ordered by Seat with CSV Export
- **Description:** As an operator, I want to inspect and export the full passenger manifest for a train run ordered by seat number (1 to 100), so that onboard verification can be performed.
- **Type:** User Story
- **Epic:** `EPIC-010`
- **Parent Feature:** `FEAT-027`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-025`
- **Related Use Cases:** `UC-016`
- **Related Acceptance Criteria:** `AC-021`, `AC-022`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `GET /api/v1/operator/schedules/:id/manifest` returns passenger roster ordered by `seatNumber ASC`; frontend renders searchable table with CSV export button.

#### US-027: Operator Train Delay Console & Audit Trail
- **ID:** `US-027`
- **Title:** Operational Status Console with Audit Logging
- **Description:** As an operator, I want to publish train delays from my dashboard with reasons, so that schedules reflect accurate operating statuses.
- **Type:** User Story
- **Epic:** `EPIC-010`
- **Parent Feature:** `FEAT-028`
- **Priority:** Medium
- **Status:** Ready
- **Dependencies:** `US-012`, `US-025`
- **Related Use Cases:** `UC-017`
- **Related Acceptance Criteria:** `AC-023`, `AC-024`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Status update modal in operator console updates schedule status and creates immutable audit record in `audit_logs` collection.

---

### EPIC-011: Admin Dashboard

#### US-028: Master Data Administration Console (Stations, Trains, Routes)
- **ID:** `US-028`
- **Title:** Unified Admin Console for Railway Master Catalogs
- **Description:** As an administrator, I want a single interface to manage stations, trains, routes, schedules, and fares, so that I can maintain operational railway configurations.
- **Type:** User Story
- **Epic:** `EPIC-011`
- **Parent Feature:** `FEAT-029`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-008`, `US-009`, `US-010`
- **Related Use Cases:** `UC-018` to `UC-023`
- **Related Acceptance Criteria:** `AC-025`, `AC-026`, `AC-027`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** `/admin/stations`, `/admin/trains`, `/admin/routes`, and `/admin/schedules` portals with CRUD modals and data tables.

#### US-029: User Governance & Role Assignment Portal
- **ID:** `US-029`
- **Title:** User Management Table with Role Promotion and Guardrails
- **Description:** As an administrator, I want to view registered users and assign `operator` or `admin` roles, while protecting against demoting the last administrator.
- **Type:** User Story
- **Epic:** `EPIC-011`
- **Parent Feature:** `FEAT-030`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-006`
- **Related Use Cases:** `UC-024`, `UC-025`
- **Related Acceptance Criteria:** `AC-028`, `AC-029`
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Medium (Last admin protection validation)
- **Definition of Done:** `/admin/users` allows searching users, changing roles; blocks demoting or suspending the sole active admin with `400 Bad Request` (`CANNOT_DEMOTE_LAST_ADMIN`).

#### US-030: System-Wide Booking Monitoring & 48-Hour Refund Queue
- **ID:** `US-030`
- **Title:** Operational Booking Monitor & Refund Queue Reconciliation
- **Description:** As an administrator, I want to monitor all booking transactions and manage the 48-hour refund queue, so that customer inquiries and financial discrepancies can be resolved.
- **Type:** User Story
- **Epic:** `EPIC-011`
- **Parent Feature:** `FEAT-031`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-019`, `US-020`
- **Related Use Cases:** `UC-026`, `UC-027`
- **Related Acceptance Criteria:** `AC-030`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (Financial audit reconciliation)
- **Definition of Done:** `/admin/bookings` and `/admin/payments` display real-time transaction logs; dedicated tab shows `REFUND_PENDING` records with 48-hour SLA timers and action buttons.

---

### EPIC-012: Testing and Quality Assurance

#### US-031: Unit & Contract Validation Test Suite
- **ID:** `US-031`
- **Title:** Automated Unit Testing for Shared Schemas & Domain Logic
- **Description:** As a QA engineer, I want automated unit tests for all shared Zod schemas and domain calculation functions, so that regressions are caught immediately.
- **Type:** User Story
- **Epic:** `EPIC-012`
- **Parent Feature:** `FEAT-032`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-003`
- **Related Use Cases:** All Use Cases
- **Related Acceptance Criteria:** Gate 5 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Vitest suite with $\ge 80\%$ line coverage over `@railway/shared` and backend utilities; passes in CI.

#### US-032: High-Concurrency Race Condition Simulation Suite
- **ID:** `US-032`
- **Title:** Stress Test Suite for Concurrent Seat Holds & Collisions
- **Description:** As a QA engineer, I want an automated stress test simulating 50+ concurrent hold requests for the same seat, so that hardware-level unique constraint protection is proven.
- **Type:** User Story
- **Epic:** `EPIC-012`
- **Parent Feature:** `FEAT-033`
- **Priority:** Critical
- **Status:** Ready
- **Dependencies:** `US-014`, `US-015`
- **Related Use Cases:** `UC-007`
- **Related Acceptance Criteria:** `AC-011`, `AC-012`
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** **High** (Concurrency harness setup and deterministic assertions)
- **Definition of Done:** Integration test launches 50 concurrent requests against a single seat; asserts exactly 1 success (`201`) and 49 conflicts (`409`); zero duplicate hold records in MongoDB.

#### US-033: End-to-End User Journey Automation (Playwright)
- **ID:** `US-033`
- **Title:** End-to-End Test Suite for Search $\rightarrow$ Hold $\rightarrow$ Pay $\rightarrow$ Ticket Journey
- **Description:** As a QA engineer, I want an automated Playwright E2E suite covering the complete passenger journey, so that end-user workflows are verified across browsers.
- **Type:** User Story
- **Epic:** `EPIC-012`
- **Parent Feature:** `FEAT-034`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-017`, `US-019`, `US-022`
- **Related Use Cases:** `UC-001` through `UC-011`
- **Related Acceptance Criteria:** All Passenger ACs
- **Estimated Effort:** 8 Story Points (Provisional)
- **Risk Level:** Medium (Browser automation flakiness management)
- **Definition of Done:** Headless Playwright test executes full flow from homepage search to confirmation and ticket view without flakiness.

---

### EPIC-013: Deployment and Production Readiness

#### US-034: Containerization & Environment Configuration
- **ID:** `US-034`
- **Title:** Dockerfiles & Environment Variable Validation
- **Description:** As a DevOps engineer, I want optimized Docker images and strict environment validation on startup, so that applications deploy predictably in production.
- **Type:** User Story
- **Epic:** `EPIC-013`
- **Parent Feature:** `FEAT-035`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-001`
- **Related Use Cases:** Production Readiness
- **Related Acceptance Criteria:** Gate 1 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Multi-stage Dockerfiles for `apps/api` and `apps/web`; Zod schema validates required environment variables on startup (fails fast if `MONGODB_URL` is missing).

#### US-035: Health Checks & Production Observability
- **ID:** `US-035`
- **Title:** Liveness/Readiness Probes & Structured Logging
- **Description:** As an operations engineer, I want `/health/live` and `/health/ready` endpoints with structured JSON logging, so that platform health and uptime can be monitored.
- **Type:** User Story
- **Epic:** `EPIC-013`
- **Parent Feature:** `FEAT-036`
- **Priority:** Medium
- **Status:** Ready
- **Dependencies:** `US-034`
- **Related Use Cases:** System Operations
- **Related Acceptance Criteria:** Gate 6 (DoD)
- **Estimated Effort:** 3 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Health endpoints check MongoDB ping; Winston/Pino logger outputs structured JSON with request IDs and timestamps.

#### US-036: Production Security Hardening (Helmet, CORS, Rate Limiting)
- **ID:** `US-036`
- **Title:** Security Headers, CORS Whitelist & Rate Limiting Middleware
- **Description:** As a security engineer, I want Helmet headers, strict CORS configuration, and IP rate limiting, so that the API is protected against brute force and web attacks.
- **Type:** User Story
- **Epic:** `EPIC-013`
- **Parent Feature:** `FEAT-037`
- **Priority:** High
- **Status:** Ready
- **Dependencies:** `US-006`
- **Related Use Cases:** Security Architecture
- **Related Acceptance Criteria:** Gate 4 (DoD)
- **Estimated Effort:** 5 Story Points (Provisional)
- **Risk Level:** Low
- **Definition of Done:** Helmet configured with CSP and HSTS; CORS restricted to frontend domain; express-rate-limit protecting auth and booking endpoints.
