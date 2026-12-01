# Requirements Traceability Matrix (RTM)

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing  
**Author:** Senior QA Architect & Product Owner  
**Status:** Approved Specification (Stage 3.1)  
**Date:** 2026-11-30  

---

## 1. Traceability Purpose & Architecture Cross-Reference

This Requirements Traceability Matrix (RTM) establishes bidirectional traceability across all phases of engineering:
$$\text{PRD Requirements (FR)} \longleftrightarrow \text{Use Cases (UC)} \longleftrightarrow \text{Acceptance Criteria (AC)} \longleftrightarrow \text{Business Rules (BR)} \longleftrightarrow \text{Architectural Decisions (ADR)}$$

### Referenced Architecture Decisions
- **ADR-001:** Modular Monolith Architecture with npm Workspaces
- **ADR-002:** Concurrency Control and Seat Locking (Reconciled with MongoDB)
- **ADR-003:** Pure On-Demand Seat Hold Expiration
- **ADR-004:** RESTful API Contracts with Shared Zod Schemas
- **ADR-005:** Better Auth Session Management with HTTP-Only Cookies
- **ADR-006:** Simulated Payment Gateway Integration
- **ADR-007:** MongoDB Atlas Adoption Strategy (Replica Set ACID Transactions)
- **ADR-008:** Expired Seat Reservation Replacement (Atomic Clean-and-Insert)

---

## 2. Complete Traceability Matrix

| FR ID | Functional Requirement Description | Use Case(s) | Acceptance Criteria | Business Rule(s) | ADR Reference | Test Verification Level |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-1.1** | User registration with email, password, full name, phone number | `UC-001` | `AC-001`, `AC-003` | `BR-021`, `BR-022` | ADR-001, ADR-005 | API Integration & E2E |
| **FR-1.2** | Role-based authentication supporting `passenger`, `operator`, `admin` | `UC-001`, `UC-002`, `UC-025` | `AC-001`, `AC-004`, `AC-028` | `BR-021` | ADR-005 | Unit & API Integration |
| **FR-1.4** | Passwords hashed using industry-standard one-way cryptography | `UC-001`, `UC-002` | `AC-001`, `AC-005` | `BR-022` | ADR-005 | Security / Unit |
| **FR-1.5** | Authenticated sessions maintained via secure HTTP-only cookies | `UC-001`, `UC-002` | `AC-001`, `AC-004` | `BR-022` | ADR-005 | Security / E2E |
| **FR-2.1** | Master station catalog management (code, name, city, division) | `UC-018` | `AC-025`, `AC-026` | `BR-021` | ADR-001, ADR-007 | API Integration |
| **FR-2.2** | Train profiles with unique train number and 100 capacity | `UC-019` | `AC-025` | `BR-011`, `BR-021` | ADR-007 | API Integration |
| **FR-2.3** | Train schedules linking train, route, departure/arrival timestamps, base fare | `UC-022` | `AC-027` | `BR-001`, `BR-021` | ADR-007 | API Integration |
| **FR-2.4** | Real-time delay updates and operational schedule status publishing | `UC-017` | `AC-023`, `AC-024` | `BR-023` | ADR-004 | API Integration & E2E |
| **FR-3.1** | Train search by origin station, destination station, and journey date | `UC-003` | `AC-006`, `AC-007` | `BR-012` | ADR-004, ADR-007 | API Integration & E2E |
| **FR-3.2** | Search results with train details, duration, fare, and available seats | `UC-003`, `UC-004` | `AC-006` | `BR-012` | ADR-004 | Frontend & API Integration |
| **FR-3.3** | Zero-state handling when no trains operate between selected stations | `UC-003` | `AC-008` | `BR-012` | ADR-004 | Frontend E2E |
| **FR-4.1** | Visual interactive seat map display | `UC-005` | `AC-009` | `BR-011` | ADR-004 | Frontend E2E |
| **FR-4.2** | Uniform capacity of 100 seats numbered 1 to 100 in 20x5 grid | `UC-005`, `UC-020` | `AC-009` | `BR-011` | ADR-007 | Frontend & Unit |
| **FR-4.3** | Discrete seat states: `AVAILABLE`, `HELD`, `BOOKED` | `UC-005`, `UC-006` | `AC-009` | `BR-001`, `BR-007` | ADR-002, ADR-007 | API Integration |
| **FR-4.4** | Atomic 10-minute hold window during checkout | `UC-007` | `AC-010` | `BR-001`, `BR-007` | ADR-002, ADR-003, ADR-008 | API Concurrency Test |
| **FR-4.5** | Concurrency control preventing double holds via unique constraint | `UC-007` | `AC-011` | `BR-014`, `BR-015` | ADR-002, ADR-007, ADR-008 | High-Concurrency Stress Test |
| **FR-4.6** | Multi-seat selection in single transaction (1 to 100 seats) | `UC-006`, `UC-007` | `AC-010` | `BR-013` | ADR-004 | API Integration |
| **FR-5.1** | Pending booking initiates visible 10-minute client countdown timer | `UC-007`, `UC-008` | `AC-010` | `BR-007` | ADR-003 | Frontend E2E |
| **FR-5.2** | Passenger details (Name, Age) captured for each held seat | `UC-007` | `AC-010` | `BR-001` | ADR-004 | API Validation Test |
| **FR-5.3** | Simulated payment gateway integration with deterministic outcomes | `UC-008` | `AC-014`, `AC-016` | `BR-005` | ADR-006 | API Integration |
| **FR-5.4** | Transition to CONFIRMED, unique PNR generation, payment persistence | `UC-008`, `UC-009` | `AC-014` | `BR-002` | ADR-002, ADR-007 | API Transaction Test |
| **FR-5.5** | On-demand hold expiration releasing seats back to AVAILABLE | `UC-005`, `UC-007` | `AC-009`, `AC-012` | `BR-008`, `BR-009` | ADR-003, ADR-008 | API Integration |
| **FR-5.6** | Post-expiration payment aborted with exact 48-hour refund message | `UC-008` | `AC-015` | `BR-019` | ADR-006, ADR-008 | E2E & Edge Case Test |
| **FR-6.1** | Digital ticket issuance with PNR, seats, schedule, fare, receipt | `UC-009`, `UC-011` | `AC-018` | `BR-002` | ADR-004 | Frontend & PDF Verification |
| **FR-6.2** | Personal booking history ("My Bookings") for authenticated passenger | `UC-010` | `AC-017` | `BR-024` | ADR-004 | E2E & Security Test |
| **FR-7.1** | Operator dashboard for daily operational train schedule overview | `UC-013` | `AC-021` | `BR-021`, `BR-023` | ADR-004 | E2E & RBAC Test |
| **FR-7.2** | Passenger manifest view and export for assigned train schedules | `UC-016` | `AC-021`, `AC-022` | `BR-023` | ADR-004 | API & Export Test |
| **FR-7.3** | Train operational status and delay updates by operators | `UC-017` | `AC-023` | `BR-023` | ADR-004 | API Integration |
| **FR-7.4** | Full Admin CRUD over master data, trains, users, and audit logs | `UC-018` to `UC-027` | `AC-025` to `AC-030` | `BR-021` | ADR-001, ADR-007 | Integration & RBAC Test |
| **FR-8.1 / FR-8.2** | Final sales policy; post-MVP cancellation policy placeholder | `UC-012` | `AC-020` | `BR-018`, `BR-020` | ADR-001 | API Integration |

---

## 3. Analysis of Requirements Gaps & Edge Cases

| Potential Gap / Edge Case | Current System Resolution | Risk Assessment | Action Required |
| :--- | :--- | :--- | :--- |
| **Passenger closes browser during active 10-minute hold** | Hold persists in database until `expiresAt`. If passenger returns within 10 minutes, booking is recoverable via `/my-bookings` in `PENDING` state. If not, seat releases automatically on-demand. | Low | Covered by `BR-007` and `BR-008`. |
| **Network partition during payment simulation submission** | Passenger retries payment with same `bookingId` or `Idempotency-Key`. System returns existing status. | Medium | Covered by `BR-006`. |
| **Simulated Payment Provider delays response beyond 10-minute mark** | If gateway takes > 10s and hold crosses `expiresAt` before completion, transactional validation detects timeout, aborts ticket generation, queues refund, and returns `SEAT_UNAVAILABLE_REFUND_PENDING` (422). | High | Fully covered by `BR-019` and `AC-015`. |
| **Admin attempts to delete station or train referenced in active bookings** | System enforces referential integrity at application level, returning `400 Bad Request` (`STATION_HAS_ACTIVE_SCHEDULES`). | Medium | Covered by `AC-026`. |
| **Zero seats available on train schedule** | Search cards display `0 Seats Available`, seat selection CTA is disabled, seat map prevents selections. | Low | Covered by `BR-012`. |

---

## 4. Identified Missing Requirements & Decisions Requiring Approval

The following items are formally identified as missing requirements or open business decisions requiring Product Owner approval:

1. **Missing Requirement / Decision: Post-MVP Voluntary Cancellation Policy (`BR-020`)**
   - *Current Baseline:* For MVP, all confirmed ticket bookings are strictly final and non-refundable (`BR-018`).
   - *Missing Specification:* Should future versions support voluntary cancellations? If so, what are the approved refund slabs (e.g. Bangladesh Railway standard 48h/24h/12h/6h time deductions), and how should refunded seats be returned to inventory?
   - *Status:* **Requires Product Owner Approval.**
2. **Decision: 48-Hour Refund Settlement Workflow**
   - *Current Baseline:* Payments submitted after hold expiration reject ticket generation, queue a `REFUND_PENDING` record in MongoDB, and display: *"Ticket is not available anymore. Your money will be refunded in 48 hours."* (`BR-019`).
   - *Decision for Approval:* Should post-MVP refunds be settled via an automated background disbursement job, or remain an operator-managed manual bank/gateway reconciliation action in the Admin portal?
   - *Status:* **Requires Product Owner Approval.**
3. **Decision: Route Scope & Multi-Stop Intermediate Stations**
   - *Current Baseline:* Routes are strictly point-to-point without intermediate station inventory segment reuse (`BR-016`).
   - *Decision for Approval:* Confirm that multi-stop segment inventory reuse remains deferred to Phase 2.
   - *Status:* **Approved for MVP; Deferred to Phase 2.**
