# Railway Ticket Booking System — Product Requirements Document (PRD)

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing (Bangladesh Railway Context)  
**Author:** Senior Business Analyst & Railway Domain Expert  
**Status:** Baseline Document  
**Date:** 2026-11-29  

---

## 1. Executive Summary & Objective

The objective of this system is to deliver a reliable, secure, and user-centric online ticket booking platform for intercity railway operations. The system enables passengers to search train schedules, select individual seats on visual coach layouts, reserve seats under concurrent traffic conditions, and securely complete payments.

This document formally captures all stakeholders, user roles, functional requirements (FRs), non-functional requirements (NFRs), and operational workflows. To maintain strict engineering honesty, requirements explicitly distinguish between **verified official Bangladesh Railway (BR) policies** and **scoped system assumptions / MVP simplifications**.

---

## 2. Stakeholders & User Personas

| Stakeholder / Persona | Description & Interests | Key Responsibilities |
| :--- | :--- | :--- |
| **Passenger** | End-user traveling via railway. Prioritizes intuitive search, fast seat selection, reliable payment, and instant ticket receipt issuance. | Searches schedules, reserves seats, completes payment, and presents digital ticket during travel. |
| **Train Operator / Station Master** | Railway operational personnel managing specific train lines, daily schedules, and platform departures. | Monitors real-time train occupancy, updates delays or departure status, and prints/views passenger manifests. |
| **System Administrator** | Technical and operational administrator ensuring platform health, master data integrity, and compliance. | Manages station catalog, train configurations, operator accounts, and system-wide audits. |
| **Train Ticket Examiner (TTE)** *(Future Vision)* | Onboard staff verifying passenger identity and physical occupancy against digital manifests. | Scans passenger QR codes and validates passenger names against assigned seats. |
| **Railway Authority (e.g. Bangladesh Railway / Ministry of Railways)** | Regulatory and governing body setting fare structures, quotas, safety policies, and legal ticketing rules. | Governs commercial policies, legal terms of carriage, and identity mandates. |

---

## 3. Functional Requirements (FR)

### FR-1: Account & Identity Management
- **FR-1.1:** The system shall support user registration with valid email, password, full name, and mobile number.
- **FR-1.2:** The system shall enforce role-based authentication using Better Auth, supporting three primary roles: `passenger`, `operator`, and `admin`.
- **FR-1.3 (BR Context):** In full Bangladesh Railway policy, accounts require National ID (NID) or Birth Certificate verification paired with biometric-verified mobile numbers. *(For MVP: Email and password authentication is assumed).*
- **FR-1.4:** Passwords must be hashed using industry-standard one-way cryptographic algorithms (Argon2id/bcrypt). Plaintext passwords must never be logged or persisted.
- **FR-1.5:** Authenticated sessions must be maintained using secure, HTTP-only, `SameSite=Strict` cookies.

### FR-2: Station, Train, & Route Management
- **FR-2.1:** The system shall maintain a master station catalog, storing station code (e.g., `DA` for Dhaka, `CTG` for Chattogram), station name, city/division, and geographical metadata.
- **FR-2.2:** The system shall maintain train profiles, storing train number (e.g., `701`), train name (e.g., *Suborno Express*), and total seat capacity.
- **FR-2.3:** The system shall support train schedules defining departure station, arrival station, departure timestamp, arrival timestamp, and base fare per seat.
- **FR-2.4 (Operator/Admin):** Operators and Admins shall have the ability to create, update, or adjust train schedules and publish real-time delays.

### FR-3: Train Search & Schedule Discovery
- **FR-3.1:** Passengers shall be able to search for available trains by specifying:
  - Source Station (Origin)
  - Destination Station (Destination)
  - Journey Date (Day of travel)
- **FR-3.2:** Search results shall display:
  - Train Name & Train Number
  - Departure Time & Origin Station
  - Estimated Arrival Time & Destination Station
  - Approximate Travel Duration
  - Fare per Seat
  - Real-Time Count of Available Seats (out of total capacity)
- **FR-3.3:** If no trains operate between the selected pair on that date, the system shall return an informative zero-state message with alternative suggestions.

### FR-4: Seat Map & Reservation Engine
- **FR-4.1:** Upon selecting a train schedule, the passenger shall be presented with an interactive visual seat map.
- **FR-4.2 (Capacity Boundary):** Each train shall feature a maximum capacity of 100 seats, numbered 1 to 100, presented in a structured grid (e.g., 20 rows $\times$ 5 seats).
- **FR-4.3 (Seat States):** Each seat on the visual map shall indicate one of three discrete states:
  - `AVAILABLE`: Can be clicked and selected.
  - `HELD`: Currently locked by another passenger undergoing checkout.
  - `BOOKED`: Confirmed and paid.
- **FR-4.4 (Atomic Hold):** Selecting available seats and initiating checkout shall place a temporary transactional hold (`expires_at` set to 10 minutes from creation).
- **FR-4.5 (Concurrency Control):** The backend shall use database transactions (`prisma.$transaction`) with a composite unique constraint `UNIQUE(schedule_id, seat_number)` so that simultaneous attempts to reserve the same seat result in exactly one successful hold (`201 Created`) and all competing attempts receive a conflict error (`409 Conflict`).
- **FR-4.6:** A passenger may select and hold multiple available seats in a single reservation with no artificial per-person limit.

### FR-5: Booking & Payment Lifecycle
- **FR-5.1:** A booking in `PENDING` status initiates a visible 10-minute countdown timer on the client interface.
- **FR-5.2:** Passengers shall supply passenger details (Full Name, Age) for each reserved seat prior to payment submission.
- **FR-5.3:** The system shall integrate a payment gateway module. *(For MVP: Simulated/mock payment provider allowing instant success/failure verification and deterministic testing).*
- **FR-5.4:** Upon successful payment verification, the system shall atomically transition the booking status to `CONFIRMED`, generate a unique Booking Reference (PNR), and persist payment transaction details.
- **FR-5.5 (Hold Timeout):** If payment is not completed before the 10-minute hold expires, background reconciliation or on-demand checks shall release the seats back to `AVAILABLE`.
- **FR-5.6:** If a payment attempt is submitted after hold expiration or seats become unavailable, ticket issuance is aborted, a refund record is queued, and the system displays the message: *"Ticket is not available anymore. Your money will be refunded in 48 hours."*

### FR-6: Ticket Issuance & Proof of Travel
- **FR-6.1:** Upon confirmation, the passenger shall be issued a digital ticket containing:
  - Unique Booking Reference (PNR, e.g., `BK-7F9A2B`)
  - Train Name & Train Number
  - Journey Date, Departure Time, and Origin Station
  - Destination Station and Arrival Time
  - List of Allocated Seat Numbers
  - Passenger Names & Ages
  - Total Fare Paid and Payment Transaction ID
  - Printable / Downloadable receipt view.
- **FR-6.2:** Passengers shall be able to view their complete past and upcoming booking history under their personal account.

### FR-7: Operator & Admin Workflows
- **FR-7.1 (Operator):** Operators shall access an operational dashboard listing assigned train schedules for the day.
- **FR-7.2 (Manifest View):** Operators shall be able to view and export the complete Passenger Manifest for any train schedule, listing seat numbers, passenger names, booking references, and contact details.
- **FR-7.3 (Train Status Updates):** Operators shall have permission to update operational schedule status (`ON_TIME`, `DELAYED`, `DEPARTED`, `ARRIVED`).
- **FR-7.4 (Admin):** Admins shall have full CRUD permissions over stations, trains, and user/operator accounts.

### FR-8: Cancellation & Refund Processing
- **FR-8.1 (Full BR Policy):** Official BR ticketing allows passenger cancellations subject to strict time-slab deductions (see [BUSINESS_RULES.md](file:///f:/projects/railway-express-tickets/docs/domain/BUSINESS_RULES.md)).
- **FR-8.2 (MVP Boundary):** In accordance with the approved MVP requirements, cancellation and refund workflows are **explicitly excluded**. Bookings once confirmed are final.

---

## 4. Non-Functional Requirements (NFR)

### NFR-1: Performance & High Concurrency
- **NFR-1.1:** Under simulated peak booking conditions (e.g. rush-hour seat release), the API search endpoint shall respond with $P_{95} \le 300\text{ ms}$.
- **NFR-1.2:** The seat hold transaction endpoint shall respond with $P_{99} \le 500\text{ ms}$ under concurrent load.
- **NFR-1.3:** The database connection pool must gracefully handle concurrent connection demands without connection starvation or unhandled pool timeouts.

### NFR-2: ACID Transactional Integrity
- **NFR-2.1:** Zero tolerance for double-booking anomalies under any concurrent traffic spike.
- **NFR-2.2:** Multi-table writes (Booking, BookingSeat, Payment, AuditLog) must be strictly wrapped inside atomic database transactions (`prisma.$transaction`).

### NFR-3: Security & Data Privacy
- **NFR-3.1:** All communication between client and server must use HTTPS with TLS 1.3 / 1.2.
- **NFR-3.2:** Protection against OWASP Top 10 vulnerabilities:
  - Parameterized queries via Prisma to eliminate SQL Injection.
  - Strict Zod schema validation on all incoming payloads.
  - Helmet middleware enforcing CSP, HSTS, and X-Frame-Options (`DENY`).
  - CORS strictly configured to permit only trusted frontend origins.
- **NFR-3.3:** Role-Based Access Control (RBAC) enforced on all private API endpoints. Unauthorized requests return `401 Unauthorized` or `403 Forbidden`.

### NFR-4: Reliability & Availability
- **NFR-4.1:** The backend server must remain completely stateless to support horizontal scaling and immediate failover.
- **NFR-4.2:** Unhandled runtime exceptions must be intercepted by the global error middleware, preventing process crashes and returning standardized error envelopes.

### NFR-5: Usability & Accessibility
- **NFR-5.1:** The frontend interface must be fully responsive across mobile, tablet, and desktop viewports.
- **NFR-5.2:** Visual seat selection must provide high contrast between available, held, and occupied seats, accessible to keyboard navigation and screen readers.

---

## 5. End-to-End Operational Workflows

### 5.1 Passenger Workflow

```
[Passenger]
     │
     ▼
1. Search Trains (Origin, Destination, Date)
     │
     ▼
2. Browse Results & Select Schedule
     │
     ▼
3. Interactive Seat Map (View 100 Seats)
     │ Select Seat Numbers (e.g., #12, #13)
     ▼
4. Enter Passenger Details (Name, Age)
     │ Click "Proceed to Checkout"
     ▼
5. POST /api/v1/bookings (Backend acquires 10-minute hold)
     │ 10-minute countdown begins
     ▼
6. Submit Payment (Simulated Provider)
     │
     ├─► [Payment Fails / Cancelled] ──► Release hold & notify passenger
     │
     └─► [Payment Succeeds]
              │
              ▼
7. Booking status transitions to CONFIRMED
     │
     ▼
8. E-Ticket Generated & Displayed (PNR, Seat Details, QR Code)
```

### 5.2 Operator Workflow

```
[Operator]
     │
     ▼
1. Login with Operator Credentials
     │
     ▼
2. Access Operator Dashboard
     │ Filter by Station / Assigned Trains
     ▼
3. Select Specific Train Schedule
     │
     ├─► View Real-Time Seat Occupancy (e.g. 84/100 Booked)
     ├─► Generate / Export Passenger Manifest (Names, Seats, PNRs)
     └─► Update Train Operational Status (On-Time / Delayed by X mins)
```

### 5.3 Administrator Workflow

```
[Admin]
     │
     ▼
1. Login with Admin Credentials
     │
     ▼
2. Master Data Management:
     ├─► Add / Edit Stations (Name, Code, Division)
     ├─► Add / Configure Trains (Train Number, Name, 100 Seats)
     └─► Create Train Schedules (Route, Timing, Base Fare)
     │
     ▼
3. User & Operator Administration:
     ├─► Provision Operator Accounts
     └─► Review Booking Logs & System Activity
```

---

## 6. Requirements Traceability: Full BR Vision vs. MVP Scope

| Feature / Domain Area | Full Bangladesh Railway Vision | MVP Scope Baseline | Status |
| :--- | :--- | :--- | :--- |
| **Authentication** | NID / Birth Certificate verification paired with biometric SIM phone numbers | Email + Password authentication via Better Auth | **MVP Scoped** |
| **User Roles** | Passenger, Station Staff, Guard, TTE, Booking Clerk, Admin | 3 Roles: `passenger`, `operator`, `admin` | **MVP Scoped** |
| **Route Network** | Multi-stop networks with intermediate stations (e.g., Dhaka $\rightarrow$ CTG with 8 intermediate stops) | Point-to-Point direct routes only | **MVP Scoped** |
| **Coach & Seat Types** | Multiple coaches (10–18 coaches), multi-class (Shovon Chair, Snigdha, AC Berth, etc.) | Single train unit, 100 uniform seats (1–100), no classes | **MVP Scoped** |
| **Purchase Limits** | Strict maximum of 4 tickets per NID per journey | No per-person ticket limit | **MVP Scoped** |
| **Cancellations & Refunds** | Tiered refund slabs (48h, 24h, 12h, 6h) with fee deductions | No cancellation, no refund | **MVP Scoped** |
| **Waitlisting (RAC)** | Waiting list tickets issued upon quota exhaustion | No waitlist; booking closes when 100 seats fill | **MVP Scoped** |
| **Payment Gateways** | bKash, Nagad, Rocket, Visa/Mastercard/Amex via local merchant aggregators | Simulated/mock payment provider | **MVP Scoped** |

---

## 7. Deferred Features & Ambiguities (Out of MVP Scope)

Per architectural directive, all operational ambiguities and complex edge cases are formally deferred to future versions to keep the MVP simple, reliable, and predictable:

1. **Onboard TTE Verification & QR Scanner:** Onboard digital ticket scanning by TTEs is deferred. For the MVP, operators view a standard read-only passenger manifest table for their assigned train schedules.
2. **Recurring Schedule Rule Generators:** Automated cron generation of weekly train recurrence patterns is deferred. For the MVP, schedules are explicitly dated individual calendar records created via admin/operator endpoints or seeded into the database.
3. **Background Daemon / Cron for Seat Expiration:** Heavy background worker processes, Redis queues, and cron jobs for hold expiration are deferred. The MVP uses **pure on-demand evaluation** (`expires_at < NOW()`) during seat queries and booking creation, eliminating external infrastructure dependencies.
4. **Advance Booking Calendar Horizons:** Artificial 10-day booking window logic is deferred. The MVP search allows any journey date that has an active schedule in the database.
5. **Multi-Stop Segment Inventory Allocation:** Intermediate station stops and segment-based inventory tracking are deferred. The MVP exclusively supports direct point-to-point journeys.
6. **Ticket Cancellation, Refunds, and Waitlists:** Post-purchase ticket cancellations, partial refund slabs, gateway credit reversals, and waitlisting (RAC) are strictly deferred. All MVP purchases are final.

