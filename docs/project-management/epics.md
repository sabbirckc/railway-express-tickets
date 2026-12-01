# Agile Epics Specification

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing  
**Author:** Agile Project Manager, Technical Product Owner, & Engineering Lead  
**Status:** Approved Baseline (Stage 4.1)  
**Date:** 2026-11-30  

---

## 1. Executive Summary & Epic Structure

The Railway Express Ticket Booking System is structured into **13 cohesive Epics** spanning foundational architecture, transactional core engines, user-facing role dashboards, quality assurance, and production readiness.

### Epic Summary Table

| Epic ID | Epic Title | Primary Persona | Features Included | Provisional Story Points | Risk Level |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **EPIC-001** | Project Foundation and Monorepo | Engineering Team | FEAT-001, FEAT-002, FEAT-003 | 13 | Low |
| **EPIC-002** | Authentication and Authorization | All Users (Passenger, Operator, Admin) | FEAT-004, FEAT-005, FEAT-006 | 21 | Medium |
| **EPIC-003** | Railway Master Data | Admin | FEAT-007, FEAT-008, FEAT-009 | 13 | Low |
| **EPIC-004** | Train Search and Schedule Management | Passenger, Operator, Admin | FEAT-010, FEAT-011, FEAT-012 | 21 | Medium |
| **EPIC-005** | Seat Availability and Reservation | Passenger | FEAT-013, FEAT-014, FEAT-015 | 34 | **High** |
| **EPIC-006** | Booking Management | Passenger, Admin | FEAT-016, FEAT-017, FEAT-018 | 21 | Medium |
| **EPIC-007** | Simulated Payment | Passenger | FEAT-019, FEAT-020, FEAT-021 | 21 | **High** |
| **EPIC-008** | Ticket Generation | Passenger, Operator | FEAT-022, FEAT-023 | 13 | Low |
| **EPIC-009** | Passenger Dashboard | Passenger | FEAT-024, FEAT-025 | 13 | Low |
| **EPIC-010** | Operator Dashboard | Operator | FEAT-026, FEAT-027, FEAT-028 | 21 | Medium |
| **EPIC-011** | Admin Dashboard | Admin | FEAT-029, FEAT-030, FEAT-031 | 21 | Medium |
| **EPIC-012** | Testing and Quality Assurance | QA & Engineering | FEAT-032, FEAT-033, FEAT-034 | 21 | Medium |
| **EPIC-013** | Deployment and Production Readiness | DevOps & Operations | FEAT-035, FEAT-036, FEAT-037 | 13 | Medium |
| **Total** | | | **37 Features** | **226 Points** | |

*Note: Story point estimates are provisional and subject to sprint velocity calibration once active team capacity is established.*

---

## 2. Detailed Epic Descriptions

### EPIC-001: Project Foundation and Monorepo
- **Goal:** Establish a clean, scalable npm workspaces monorepo housing the Express backend, Next.js frontend, and shared contracts package, configured with TypeScript, Prisma, ESLint, and Prettier.
- **Scope & Architecture:**
  - Modular monolith architecture per ADR-001.
  - Root workspace orchestration with `apps/api`, `apps/web`, and `packages/shared`.
  - Shared Zod validation schemas, TypeScript interfaces, and API response envelopes per ADR-004.
  - MongoDB Atlas connection configuration with Prisma ORM per ADR-007.
- **Features:**
  - `FEAT-001`: Monorepo Workspace Setup & Toolchain Orchestration
  - `FEAT-002`: Database Schema Baseline & Prisma MongoDB Provider
  - `FEAT-003`: Shared Contracts & API Envelopes (`@railway/shared`)
- **Traceability:** FR-1.1, ADR-001, ADR-004, ADR-007.

---

### EPIC-002: Authentication and Authorization
- **Goal:** Implement secure, cookie-based session authentication and strict Role-Based Access Control (RBAC) supporting `passenger`, `operator`, and `admin` roles.
- **Scope & Architecture:**
  - Better Auth integration with MongoDB/Prisma adapter per ADR-005.
  - Secure, HTTP-only, `SameSite=Lax` cookie session storage (no localStorage tokens).
  - Argon2id/bcrypt password hashing; Express authentication and role guard middleware (`req.user`).
  - Next.js authentication context, middleware route protection, and auth forms.
- **Features:**
  - `FEAT-004`: Better Auth Engine & Session Lifecycle
  - `FEAT-005`: RBAC Middleware & Route Guards
  - `FEAT-006`: Frontend Auth Pages & Session State Management
- **Traceability:** FR-1.1, FR-1.2, FR-1.4, FR-1.5, UC-001, UC-002, AC-001 to AC-005, BR-021, BR-022, ADR-005.

---

### EPIC-003: Railway Master Data
- **Goal:** Provide administrative master catalog capabilities to configure railway stations, train profiles, coaches, and seats.
- **Scope & Architecture:**
  - Station entity management with unique station codes (e.g. `DA`, `CTG`).
  - Train profile management with unique train numbers (e.g. `701`) and deterministic 100-seat capacity.
  - Uniform coach topology (20 rows $\times$ 5 seats, numbered 1 to 100).
- **Features:**
  - `FEAT-007`: Station Catalog Management
  - `FEAT-008`: Train Profile Management
  - `FEAT-009`: Uniform 100-Seat Coach Configuration
- **Traceability:** FR-2.1, FR-2.2, FR-4.2, UC-018, UC-019, UC-020, AC-025, AC-026, BR-011, BR-021.

---

### EPIC-004: Train Search and Schedule Management
- **Goal:** Enable passengers to discover operational train schedules by date and route, while providing operators and administrators tools to manage schedules and report delays.
- **Scope & Architecture:**
  - Direct point-to-point route creation linking origin and destination stations.
  - Operational schedule run creation with departure/arrival timestamps and base fare.
  - Search query optimization ($P_{95} \le 300\text{ ms}$) with live availability counters.
  - Real-time delay updates (`ON_TIME`, `DELAYED`, `DEPARTED`, `ARRIVED`) by operators.
- **Features:**
  - `FEAT-010`: Route and Schedule Master Administration
  - `FEAT-011`: Real-Time Train Search Engine
  - `FEAT-012`: Operational Delay & Status Tracking
- **Traceability:** FR-2.3, FR-2.4, FR-3.1, FR-3.2, FR-3.3, UC-003, UC-004, UC-017, UC-021, UC-022, AC-006 to AC-008, AC-023, AC-024, BR-012, BR-023.

---

### EPIC-005: Seat Availability and Reservation
- **Goal:** Deliver an interactive visual seat map and high-concurrency reservation engine providing atomic 10-minute seat holds with zero double-booking tolerance.
- **Scope & Architecture:**
  - Interactive visual 20-row $\times$ 5-seat map indicating `AVAILABLE`, `HELD`, and `BOOKED` states.
  - High-concurrency seat locking backed by MongoDB composite unique constraint `@@unique([tripId, seatNumber])` per ADR-002 and ADR-007.
  - Pure on-demand hold expiration evaluation per ADR-003.
  - Atomic clean-and-insert hold replacement pattern per ADR-008.
- **Features:**
  - `FEAT-013`: Interactive Visual Seat Map & Live Occupancy
  - `FEAT-014`: Atomic 10-Minute Seat Hold Engine (`prisma.$transaction`)
  - `FEAT-015`: High-Concurrency Collision Handling & On-Demand Cleanup
- **Traceability:** FR-4.1 to FR-4.6, UC-005, UC-006, UC-007, AC-009 to AC-013, BR-007 to BR-015, ADR-002, ADR-003, ADR-007, ADR-008.

---

### EPIC-006: Booking Management
- **Goal:** Orchestrate the complete passenger booking lifecycle from initial `PENDING` hold through confirmation, passenger detail capture, and order history.
- **Scope & Architecture:**
  - Booking aggregate managing state transitions (`PENDING`, `CONFIRMED`, `EXPIRED`).
  - Capture of individual passenger names and ages per seat.
  - Visible 10-minute countdown timer synchronization between frontend and server.
  - Strict resource ownership query scoping (`booking.userId === req.user.id`).
- **Features:**
  - `FEAT-016`: Booking Lifecycle & Order State Machine
  - `FEAT-017`: Passenger Details Capture & Fare Calculation
  - `FEAT-018`: Checkout Orchestration & Synchronized Timer
- **Traceability:** FR-5.1, FR-5.2, UC-007, UC-009, UC-010, AC-010, AC-017, BR-001 to BR-004, BR-024.

---

### EPIC-007: Simulated Payment
- **Goal:** Provide a deterministic simulated payment gateway interface enabling testing of payment success, failure, timeout, and the post-expiration 48-hour refund SLA.
- **Scope & Architecture:**
  - Simulated payment provider adapter per ADR-006.
  - Atomic transition to `CONFIRMED` upon payment success.
  - Idempotency key handling to prevent duplicate processing.
  - Post-expiration payment handling: rejection with `422 Unprocessable Entity` (`SEAT_UNAVAILABLE_REFUND_PENDING`), automatic generation of `REFUND_PENDING` record, and display of exact 48-hour refund message.
- **Features:**
  - `FEAT-019`: Simulated Gateway Engine & Provider Adapters
  - `FEAT-020`: Payment Verification & Transactional Confirmation
  - `FEAT-021`: Expired Hold Rejection & 48-Hour Refund Processing
- **Traceability:** FR-5.3 to FR-5.6, UC-008, AC-014 to AC-016, BR-005, BR-006, BR-019, ADR-006.

---

### EPIC-008: Ticket Generation
- **Goal:** Issue cryptographically verifiable digital e-tickets upon booking confirmation, complete with unique PNR locator, QR verification payload, and printable receipt layout.
- **Scope & Architecture:**
  - Ticket issuance service triggered atomically upon payment confirmation.
  - Unique PNR code generation algorithm (e.g. `BK-8B39F1`).
  - QR code data generation encoding booking reference and passenger security signature.
  - Responsive web and print/PDF-friendly ticket receipt templates.
- **Features:**
  - `FEAT-022`: PNR Generation & Ticket Record Issuance
  - `FEAT-023`: Responsive Digital E-Ticket & Printable View
- **Traceability:** FR-6.1, UC-009, UC-011, AC-018, AC-019, BR-002, BR-024.

---

### EPIC-009: Passenger Dashboard
- **Goal:** Empower passengers to view their upcoming and completed journeys, download e-tickets, and manage their personal travel profile.
- **Scope & Architecture:**
  - "My Bookings" portal with tabs for Upcoming and Past Journeys.
  - Direct access to e-ticket cards and download receipts.
  - Read-only cancellation policy modal explaining final sales terms per `BR-018`.
- **Features:**
  - `FEAT-024`: My Bookings History & Journey Status Views
  - `FEAT-025`: Passenger Profile & Terms of Carriage View
- **Traceability:** FR-6.2, FR-8.2, UC-010, UC-012, AC-017, AC-020, BR-018, BR-024.

---

### EPIC-010: Operator Dashboard
- **Goal:** Provide train conductors and station operators dedicated tools to view assigned schedules, inspect passenger manifests, and publish operational delay updates.
- **Scope & Architecture:**
  - Operational dashboard with schedule filters by date and assigned station.
  - Comprehensive Passenger Manifest generation ordered by seat number (1 to 100) with CSV export.
  - Delay announcement modal creating immutable audit log entries.
- **Features:**
  - `FEAT-026`: Operator Schedule Overview & Assigned Trains
  - `FEAT-027`: Passenger Manifest Inspection & Export
  - `FEAT-028`: Operational Status & Delay Announcement Console
- **Traceability:** FR-7.1, FR-7.2, FR-7.3, UC-013 to UC-017, AC-021 to AC-024, BR-023.

---

### EPIC-011: Admin Dashboard
- **Goal:** Provide system administrators complete governance over railway master data, train schedules, user accounts, role assignments, and financial/refund audit queues.
- **Scope & Architecture:**
  - Full CRUD administrative portal for Stations, Trains, Routes, Schedules, and Fares.
  - User management table with role assignment actions (`passenger`, `operator`, `admin`) and last-admin protection guardrail.
  - System-wide booking monitoring and 48-hour refund queue reconciliation view.
- **Features:**
  - `FEAT-029`: Master Data Administration Console (Stations, Trains, Routes)
  - `FEAT-030`: User Governance & Role Assignment Portal
  - `FEAT-031`: System-Wide Booking & Refund Queue Monitor
- **Traceability:** FR-7.4, UC-018 to UC-027, AC-025 to AC-030, BR-021, BR-025.

---

### EPIC-012: Testing and Quality Assurance
- **Goal:** Establish a rigorous automated testing suite covering unit contracts, API integration, high-concurrency race condition simulations, and end-to-end user journeys.
- **Scope & Architecture:**
  - Unit testing with Vitest/Jest for domain logic and Zod validation.
  - API integration tests using Supertest against a MongoDB replica set memory server/Atlas cluster.
  - High-concurrency race condition test suite simulating 50+ concurrent requests on identical seats.
  - End-to-end (E2E) testing with Playwright covering passenger search-to-ticket workflow.
- **Features:**
  - `FEAT-032`: Unit & Contract Validation Test Suite
  - `FEAT-033`: High-Concurrency & Race Condition Simulation Suite
  - `FEAT-034`: End-to-End User Journey Automation (Playwright)
- **Traceability:** NFR-1.1, NFR-1.2, NFR-2.1, NFR-2.2, AC-011, AC-012.

---

### EPIC-013: Deployment and Production Readiness
- **Goal:** Package, configure, and validate containerized production deployments with health checks, structured logging, CORS/security headers, and environment validation.
- **Scope & Architecture:**
  - Docker containerization for Express backend and Next.js frontend.
  - Environment variable validation on startup (`MONGODB_URL`, `BETTER_AUTH_SECRET`, etc.).
  - Production security headers via Helmet and strict CORS whitelisting.
  - Health check endpoints (`/health/live`, `/health/ready`) and graceful shutdown handlers.
- **Features:**
  - `FEAT-035`: Containerization & Environment Configuration
  - `FEAT-036`: Health Checks & Observability
  - `FEAT-037`: Production Security Hardening (Helmet, CORS, Rate Limiting)
- **Traceability:** NFR-3.1, NFR-3.2, NFR-4.1, NFR-4.2.
