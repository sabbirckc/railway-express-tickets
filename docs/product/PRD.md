# Product Requirements Document (PRD)

**Product Name:** Railway Ticket Booking System (`railway-express-tickets`)  
**Document Version:** 1.0.0 (MVP Baseline)  
**Author:** Senior Product Manager  
**Status:** Approved for Implementation  
**Date:** 2026-11-29  

---

## 1. Executive Summary & Product Vision

### 1.1 Problem Statement
Purchasing intercity railway tickets often presents severe friction for passengers due to website crashes under peak traffic, confusing seat allocation, lack of immediate visual inventory feedback, and payment timeouts resulting in phantom reservations. For railway operators, managing station manifests and tracking operational train status requires straightforward, real-time tooling without unnecessary administrative complexity.

### 1.2 Product Vision
To build a modern, high-performance, resilient web-based railway ticket booking system. The product empowers passengers to effortlessly discover train schedules, visually select specific seats from a 100-seat coach map, securely hold them during payment, and receive instant digital tickets—guaranteeing zero double-bookings through strict ACID transactional integrity.

### 1.3 Core Product Objectives (OKRs)
- **Objective 1: Frictionless Booking Experience**
  - Enable a passenger to complete a search-to-ticket journey in under 3 minutes.
- **Objective 2: Zero Inventory Anomalies**
  - Guarantee 100% protection against double-booking under concurrent traffic through transactional locking.
- **Objective 3: Operational Transparency**
  - Provide operators with instant, accurate passenger manifests and schedule status controls.
- **Objective 4: Lean Architecture**
  - Maintain a clean, maintainable, simple-to-medium full-stack architecture that eliminates extraneous dependencies.

---

## 2. Target Users & Personas

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Target User Personas                            │
├─────────────────────┬───────────────────────────┬──────────────────────┤
│ 1. The Passenger    │ 2. The Train Operator     │ 3. The Administrator │
│ (Traveler / Booker) │ (Station / Rail Personnel)│ (System Manager)     │
└─────────────────────┴───────────────────────────┴──────────────────────┘
```

### Persona 1: The Passenger ("Rahim")
- **Profile:** Frequent intercity commuter traveling between major hubs (e.g., Dhaka to Chattogram). Uses mobile and desktop browsers.
- **Goals:** Quickly find available trains on a chosen travel date, view exactly which seats are open, select preferred seats, and check out without payment failure or seat loss.
- **Pain Points:** Stale availability numbers, losing seats while entering passenger details, slow page loads during morning ticket release.

### Persona 2: The Train Operator ("Kamal")
- **Profile:** Station master or railway operations supervisor assigned to specific trains.
- **Goals:** View real-time occupancy counts, print or export passenger manifests, and update operational delays (e.g., train running 30 minutes late).
- **Pain Points:** Desynchronized booking records, complicated software requiring extensive training.

### Persona 3: The System Administrator ("Farhana")
- **Profile:** Railway central IT administrator.
- **Goals:** Configure stations, initialize train profiles, establish schedules and fares, provision operator accounts, and inspect audit logs.
- **Pain Points:** Inflexible database schemas, lack of auditability.

---

## 3. Scope Definition & Boundary Management

### 3.1 In-Scope (MVP Release)
- **Station & Train Catalog:** Master station registry and train definitions (fixed 100 seats per train).
- **Point-to-Point Search:** Direct search by Origin Station, Destination Station, and Journey Date.
- **Interactive 100-Seat Grid:** Deterministic visual layout of seats 1 through 100 with live state indicators (`AVAILABLE`, `HELD`, `BOOKED`).
- **Transactional Seat Hold:** 10-minute reservation lock during checkout with client-side countdown timer.
- **Unlimited Ticket Booking:** No per-person ticket limit; passengers may book any number of remaining seats.
- **Simulated Payment Gateway:** Deterministic mock payment provider with instant success/failure toggle.
- **Instant Digital Ticket:** PNR generation, printable/viewable booking confirmation with seat and passenger details.
- **Authentication & RBAC:** Session-based authentication via Better Auth for 3 roles: `passenger`, `operator`, `admin`.
- **Operator Manifest View:** Live table view of booked passengers per schedule.
- **Admin Configuration:** Schedule and station management.

### 3.2 Explicitly Out-of-Scope (Excluded from MVP)
- **No Ticket Cancellations:** All ticket bookings are final upon payment.
- **No Refunds:** No refund calculations, gateway reversals, or credit balances.
- **No Waitlisting (RAC):** Booking strictly closes when all 100 seats are confirmed.
- **No Multi-Class Coach Configurations:** Uniform seating with single flat fare (no AC / Sleeper / First Class distinctions).
- **No Multi-Stop Segmented Inventory:** Routes are strictly direct point-to-point (no intermediate station boarding).
- **No External Payment Gateway Credentials:** No live Stripe/bKash/SSLCommerz merchant accounts required; simulated provider used.
- **No Dynamic / Complex Pricing:** Flat route-based fare per seat.

### 3.3 Unresolved Business Questions (Formally Deferred — Not Silently Resolved)
The following domain questions were identified during analysis and are **explicitly deferred to future product versions**:
1. *Onboard Ticket Inspection:* Whether onboard ticket verification will use handheld QR scanner hardware or mobile web apps is deferred. Operators will rely on web-based manifest tables for the MVP.
2. *Dynamic Timetable Generation:* Automatic weekly recurrence rules (e.g., daily except Tuesdays) are deferred. The MVP uses explicit calendar date schedules.
3. *Government NID Verification:* Integrating Bangladesh National ID (Porichoy API) is deferred. The MVP uses email/password authentication.
4. *Advance Booking Release Timers:* Artificial 10-day booking windows and 8:00 AM queue systems are deferred. All database-seeded dates are openly searchable.
5. *Asynchronous Background Cleaners:* Dedicated Redis/BullMQ background daemons for seat hold expiration are deferred. The MVP enforces hold expiration on-demand during queries.

---

## 4. MoSCoW Prioritization

| Category | Features Included in This Phase |
| :--- | :--- |
| **Must Have**<br>*(Non-negotiable MVP)* | - Origin/Destination/Date schedule search.<br>- Interactive 100-seat visual selection grid.<br>- 10-minute atomic seat hold with concurrency protection.<br>- Passenger details entry (Name, Age) per seat.<br>- Simulated payment checkout flow.<br>- E-ticket generation with unique Booking Reference (PNR).<br>- Better Auth with `passenger`, `operator`, and `admin` roles.<br>- Operator schedule manifest table.<br>- PostgreSQL database with Prisma ORM. |
| **Should Have**<br>*(High value, secondary)* | - Filter search results by departure time (Morning, Afternoon, Evening).<br>- Print-optimized digital ticket receipt view.<br>- Visual seat hold countdown timer in the UI header.<br>- Passenger booking history dashboard ("My Bookings"). |
| **Could Have**<br>*(Future Enhancements)* | - SMS / Email notifications upon booking confirmation.<br>- Passenger manifest export to CSV/PDF for operators.<br>- Station delay announcement banners. |
| **Won't Have (MVP)**<br>*(Explicitly excluded)* | - Ticket cancellations and refunds.<br>- Waitlist / RAC ticket issuance.<br>- Multi-stop intermediate station booking.<br>- Coach seat classes (AC Berth, Snigdha, Shovon Chair).<br>- External payment gateway integrations.<br>- NID / biometric verification. |

---

## 5. Functional Requirements (FR)

### Module A: Authentication & User Accounts
- **FR-1.1:** Passengers can register using Full Name, Email, Password, and Phone Number.
- **FR-1.2:** System supports exactly three roles: `passenger`, `operator`, and `admin`.
- **FR-1.3:** Passengers self-register; operators and admins are provisioned via seed script or admin management.
- **FR-1.4:** Sessions are managed using secure, HTTP-only, `SameSite=Strict` cookies via Better Auth.
- **FR-1.5:** Authenticated passengers can access a "My Bookings" page showing active and past tickets.

### Module B: Train Search & Schedule Discovery
- **FR-2.1:** User can search trains by selecting Origin Station, Destination Station, and Journey Date.
- **FR-2.2:** Search results show Train Name, Number, Departure Time, Arrival Time, Available Seats (out of 100), and Fare per Seat.
- **FR-2.3:** If no trains operate on the selected route/date, a clear empty state with helpful guidance is displayed.

### Module C: Seat Selection & Reservation Engine
- **FR-3.1:** Selecting a train displays an interactive visual layout of seats numbered 1 to 100 arranged in a $20 \times 5$ grid.
- **FR-3.2:** Seats dynamically indicate status: `AVAILABLE` (selectable), `HELD` (temporarily reserved by another user), or `BOOKED` (confirmed).
- **FR-3.3:** User can select any number of available seats (no per-person ticket limit).
- **FR-3.4:** Proceeding to checkout places an atomic hold on selected seats with an expiration timestamp set to $\text{Current Time} + 10\text{ minutes}$.
- **FR-3.5:** Database enforces `UNIQUE(schedule_id, seat_number)` inside `prisma.$transaction`. Concurrent requests for the same seat return HTTP `409 Conflict`.

### Module D: Checkout & Payment Flow
- **FR-4.1:** Checkout page displays a 10-minute live countdown timer.
- **FR-4.2:** Passenger must provide Passenger Name and Age for each reserved seat.
- **FR-4.3:** Payment is handled by a simulated provider with explicit "Pay Successfully" and "Simulate Payment Failure" options for verification.
- **FR-4.4:** Successful payment transitions the booking to `CONFIRMED`, generates a unique PNR, and assigns ticket numbers.
- **FR-4.5:** Payment submitted after the 10-minute window or where seat allocation fails due to concurrent expiration transitions: The system rejects ticket issuance, queues a refund ledger entry (`status: 'PENDING_REFUND'`), and displays the exact message: *"Ticket is not available anymore. Your money will be refunded in 48 hours."*

### Module E: Ticket Confirmation & Receipts
- **FR-5.1:** Confirmation page displays full booking details: PNR, train details, departure/arrival timestamps, seat numbers, passenger roster, and total amount paid.
- **FR-5.2:** Ticket includes a clean, printable layout.

### Module F: Operator & Admin Dashboards
- **FR-6.1:** Operators can view schedules for assigned trains and view real-time passenger manifests (Passenger Name, Age, Seat Number, PNR).
- **FR-6.2:** Operators can toggle train status: `ON_TIME`, `DELAYED`, `DEPARTED`.
- **FR-6.3:** Admins have full master data control over stations, trains, and schedules.

---

## 6. Non-Functional Requirements (NFR)

### NFR-1: Performance & Response Times
- **NFR-1.1:** Schedule search API response time $P_{95} \le 300\text{ ms}$.
- **NFR-1.2:** Seat reservation hold transaction $P_{99} \le 500\text{ ms}$.
- **NFR-1.3:** Frontend First Contentful Paint (FCP) $\le 1.2\text{ s}$ on standard broadband connections.

### NFR-2: Transactional Integrity & Concurrency
- **NFR-2.1:** Zero tolerance for double-booking anomalies under concurrent traffic.
- **NFR-2.2:** All state-mutating operations execute within atomic database transactions (`prisma.$transaction`).

### NFR-3: Security & Privacy
- **NFR-3.1:** OWASP Top 10 compliance: zero raw SQL concatenation (Prisma parameterized statements), Zod schema input validation, and Helmet HTTP security headers.
- **NFR-3.2:** Role-Based Access Control (RBAC) enforced on all private API routes.
- **NFR-3.3:** Zero sensitive data (passwords, auth tokens) in browser `localStorage`.

### NFR-4: Reliability & Availability
- **NFR-4.1:** Stateless backend architecture allowing horizontal scaling.
- **NFR-4.2:** Graceful error handling via unified JSON envelope (`ApiErrorResponse`), preventing server crashes.

### NFR-5: Usability & Accessibility
- **NFR-5.1:** Fully responsive interface across mobile ($375\text{px}$ width) and desktop ($1440\text{px}$ width).
- **NFR-5.2:** Visual seat map supports keyboard navigation and distinct color contrast for status indicators.

---

## 7. User Stories & Acceptance Criteria

### US-01: Train Schedule Search
**As a** passenger,  
**I want to** search for trains between two stations on a specific date,  
**So that** I can find an available train that fits my schedule.

#### Acceptance Criteria (Gherkin Syntax)
```gherkin
Scenario: Successful train search with available seats
  Given the database contains an active schedule from "Dhaka" to "Chattogram" on "2026-12-05"
  When the passenger selects Origin "Dhaka", Destination "Chattogram", Date "2026-12-05" and clicks "Search"
  Then the system displays the matching train cards showing Train Name, Times, Fare, and available seats count
  And the "Select Seats" button is enabled

Scenario: Train search with no matching schedules
  Given no trains operate between "Dhaka" and "Sylhet" on "2026-12-05"
  When the passenger searches for that route and date
  Then the system displays a clear message: "No trains found for this route and date"
  And suggests checking alternative dates
```

---

### US-02: Visual Seat Map & Selection
**As a** passenger,  
**I want to** view a visual map of all 100 seats and pick my desired seat numbers,  
**So that** I know exactly where I am sitting on the train.

#### Acceptance Criteria
```gherkin
Scenario: Viewing real-time seat availability
  Given a train schedule with 80 available seats, 10 held seats, and 10 booked seats
  When the passenger opens the seat selection view
  Then the system renders a 100-seat grid (20 rows of 5 seats)
  And available seats are displayed in neutral/green
  And held and booked seats are visually disabled with distinct indicators

Scenario: Selecting multiple available seats
  Given the passenger is viewing the seat map
  When the passenger clicks on Seat #14 and Seat #15
  Then both seats are highlighted as selected
  And the total fare summary updates dynamically to reflect 2 seats
  And the "Proceed to Checkout" button is enabled
```

---

### US-03: Atomic Seat Hold & Race Condition Prevention
**As a** passenger,  
**I want** my selected seats locked for 10 minutes while I complete payment,  
**So that** no other passenger can buy them out from under me.

#### Acceptance Criteria
```gherkin
Scenario: Acquiring a 10-minute hold
  Given Seat #42 is currently "AVAILABLE"
  When Passenger A clicks "Proceed to Checkout" for Seat #42
  Then the backend creates a booking in "PENDING" status
  And sets expires_at to exactly 10 minutes in the future
  And a 10:00 countdown timer starts on Passenger A's screen

Scenario: Concurrent attempt on the same seat (Race Condition)
  Given Passenger A and Passenger B simultaneously submit a hold request for Seat #42
  When both requests reach the database
  Then exactly one passenger receives HTTP 201 Created and proceeds to checkout
  And the second passenger receives HTTP 409 Conflict with message "Seat #42 is no longer available"
```

---

### US-04: Payment & Instant Booking Confirmation
**As a** passenger,  
**I want to** complete payment within the 10-minute window,  
**So that** my reservation is finalized and my ticket is issued.

#### Acceptance Criteria
```gherkin
Scenario: Successful payment within hold window
  Given a booking in "PENDING" status with 5 minutes remaining on the hold timer
  When the passenger enters passenger names and clicks "Pay Successfully"
  Then the system records the payment transaction
  And transitions the booking status to "CONFIRMED"
  And generates a unique Booking Reference (PNR)
  And redirects to the Ticket Confirmation page

Scenario: Payment attempted after hold expiration or seat unavailability
  Given a booking whose hold timer expired or seats are no longer available
  When the passenger attempts to submit payment
  Then the system rejects ticket issuance and queues a refund record
  And displays the message: "Ticket is not available anymore. Your money will be refunded in 48 hours."
```

---

### US-05: Operator Passenger Manifest View
**As an** operator,  
**I want to** view the complete passenger manifest for my assigned train schedule,  
**So that** station and onboard staff know exactly who is traveling in which seat.

#### Acceptance Criteria
```gherkin
Scenario: Viewing schedule manifest
  Given an authenticated user with the "operator" role
  When the operator navigates to the schedule details view
  Then the system displays a table listing: Seat Number, Passenger Name, Age, Booking PNR, and Status
  And only confirmed bookings are displayed
```

---

## 8. Technical Dependencies & Project Risks

| Risk / Dependency | Impact | Probability | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Concurrent Seat Race Condition** | High | High | Wrap hold creation in `prisma.$transaction` with database-level composite unique constraint `UNIQUE(schedule_id, seat_number)`. Competing requests catch constraint errors and return `409 Conflict`. |
| **Payment Timeout Desynchronization** | Medium | Medium | Validate `expires_at > NOW()` within the payment confirmation database transaction. Reject expired submissions cleanly. |
| **Timezone Skew (UTC vs BST)** | Medium | Low | Persist all timestamps strictly in UTC (`TIMESTAMPTZ`). Frontend explicitly renders Bangladesh Standard Time (UTC+6). |
| **Database Connection Exhaustion** | High | Low | Configure Prisma Client connection pool limits appropriately for local PostgreSQL. |
| **Scope Creep (Cancellations/Multi-stop)** | High | Medium | Strictly enforce PRD boundary: cancellations, refunds, and intermediate stops are deferred to future versions. |

---

## 9. Product Success Metrics & KPIs

```
┌────────────────────────────────────────────────────────┐
│                  Key Performance Metrics               │
├───────────────────────────────┬────────────────────────┤
│ Metric                        │ Target                 │
├───────────────────────────────┼────────────────────────┤
│ Search-to-Book Conversion     │ ≥ 25% of search users  │
│ Double-Booking Incidents      │ Exactly 0 incidents    │
│ P95 Schedule Search Latency   │ ≤ 300 ms               │
│ P99 Seat Hold Latency         │ ≤ 500 ms               │
│ Unhandled Server Exceptions   │ < 0.1% of API requests │
│ Test Suite Coverage (Critical)│ 100% path coverage     │
└───────────────────────────────┴────────────────────────┘
```

---

*This document serves as the authoritative product specification for the MVP implementation. All engineering implementation plans must trace directly to the requirements defined herein.*
