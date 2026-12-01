# Business Rules Specification

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Commercial Policies & Transactional Rules  
**Author:** Senior Business Analyst & Product Owner  
**Status:** Approved Business Rules (Stage 3.1)  
**Date:** 2026-11-30  

---

## 1. Classification & Rule Taxonomy

All formal business rules in this system are assigned a unique, immutable identifier formatted as `BR-001`, `BR-002`, `BR-003`, etc.

The rules cover the following core domain areas:
- **Booking Lifecycle:** `BR-001` through `BR-004`
- **Payment Lifecycle:** `BR-005` through `BR-006`
- **Seat Hold Lifecycle:** `BR-007` through `BR-010`
- **Seat Availability:** `BR-011` through `BR-013`
- **Reservation Conflicts:** `BR-014` through `BR-017`
- **Cancellation Rules:** `BR-018` through `BR-020`
- **Role Permissions:** `BR-021` through `BR-023`
- **Ownership Restrictions:** `BR-024` through `BR-025`

---

## 2. Formal Business Rules

### BR-001: Initial Booking Creation in Pending State (Booking Lifecycle)
- **Description:** A booking created via `POST /api/v1/bookings` must be initialized in status `PENDING`.
- **Invariants:**
  - `status = 'PENDING'`
  - `expiresAt = NOW() + 10 minutes (600 seconds)`
  - Total booking amount is immutably set to $\text{seatCount} \times \text{schedule.baseFare}$ at time of creation.
  - Linked passenger details (name, age) must be populated for every reserved seat.
- **Enforcement:** Express booking controller + Prisma transaction (`prisma.$transaction`).

### BR-002: Transition to Confirmed State (Booking Lifecycle)
- **Description:** A booking may transition from `PENDING` to `CONFIRMED` only when payment verification succeeds before `NOW() >= expiresAt`.
- **Invariants:**
  - Status transitions atomically to `CONFIRMED`.
  - A unique alphanumeric PNR locator (e.g. `BK-8B39F1`) is generated.
  - A digital ticket record is created linking all booked seats.
  - Associated seat reservations transition from `HELD` to `BOOKED` and their `expiresAt` is cleared (`null`).
- **Enforcement:** Payment service inside an atomic MongoDB replica set transaction.

### BR-003: Terminal Expired State (Booking Lifecycle)
- **Description:** If `NOW() >= expiresAt` and the booking status is `PENDING`, the booking is irrevocably expired.
- **Invariants:**
  - Status transitions to `EXPIRED`.
  - The held seats are released and eligible for acquisition by any passenger.
  - No subsequent payment can confirm an `EXPIRED` booking.
- **Enforcement:** On-demand check during payment simulation and schedule queries.

### BR-004: Terminal Cancelled State (Booking Lifecycle / MVP Boundary)
- **Description:** Confirmed bookings cannot be transitioned to `CANCELLED` by passengers under MVP operational policies.
- **Invariants:**
  - All confirmed ticket sales are final.
  - Any administrative override that cancels a booking requires super-admin authorization and creates an audit log record.
- **Enforcement:** API rejects cancellation endpoints with `400 Bad Request` (`CANCELLATION_NOT_PERMITTED`).

---

### BR-005: Simulated Payment Gateway Execution (Payment Lifecycle)
- **Description:** For MVP testing and demonstration, payment processing is executed via a deterministic simulator.
- **Invariants:**
  - Accepts payment attempts specifying outcome (`SUCCESS`, `FAIL`).
  - Generates realistic transaction references (e.g. `TXN-SIM-XXXXXX`).
  - Supports simulated payment methods: `BKASH`, `NAGAD`, `VISA_MASTERCARD`.
  - No real financial cards or mobile wallets are charged.
- **Enforcement:** Mock payment service adapter implementing `PaymentGatewayPort`.

### BR-006: Payment Idempotency (Payment Lifecycle)
- **Description:** Every payment submission must support idempotency to prevent duplicate charges or double-confirmation under network retries.
- **Invariants:**
  - Client sends unique `Idempotency-Key` or payment payload with `bookingId`.
  - If a payment with the same key/booking was already processed with `SUCCESS`, the backend returns the existing confirmed result without re-processing.
- **Enforcement:** Idempotency store check prior to executing transaction.

---

### BR-007: Strict 10-Minute Hold Window (Seat Hold Lifecycle)
- **Description:** When a passenger initiates a hold on available seats, the backend grants an exclusive hold window of exactly 10 minutes (600 seconds).
- **Invariants:**
  - The database records `expiresAt = NOW() + 600s` on each reservation record.
  - The frontend displays an active countdown timer synchronizing against `expiresAt`.
  - Once the timer expires on the client, the client displays an expiration warning and disables payment actions.
- **Enforcement:** Timestamp comparison against MongoDB server time (UTC).

### BR-008: Pure On-Demand Expiration Evaluation (Seat Hold Lifecycle)
- **Description:** Hold expiration is evaluated dynamically during live database queries and write operations without requiring background cron daemons or external queue workers.
- **Invariants:**
  - Any reservation where `status == 'HELD'` and `expiresAt <= NOW()` is treated as nonexistent/free by read queries.
  - Eliminates Redis, BullMQ, or Celery infrastructure dependencies for MVP.
- **Enforcement:** Query filters: `WHERE NOT (status = 'HELD' AND expiresAt > NOW())`.

### BR-009: Atomic Clean-and-Insert Hold Replacement (Seat Hold Lifecycle / ADR-008)
- **Description:** When a passenger requests a hold on a seat currently tagged with an expired hold (`status == 'HELD'` and `expiresAt <= NOW()`), the system must clean the expired record and insert the new hold in a single atomic transaction.
- **Invariants:**
  - Step 1: Conditionally delete any hold matching `{ tripId, seatNumber, status: 'HELD', expiresAt: { $lte: NOW } }`.
  - Step 2: Insert new reservation with `{ tripId, seatNumber, status: 'HELD', expiresAt: NOW + 10m }`.
  - Both operations execute inside `prisma.$transaction`.
- **Enforcement:** MongoDB Atlas replica set multi-document ACID transaction.

### BR-010: Hold Release on Voluntary Abandonment (Seat Hold Lifecycle)
- **Description:** If a passenger explicitly cancels checkout before payment, the associated held seats are immediately freed.
- **Invariants:**
  - Booking transitions to `EXPIRED`.
  - Seat reservations are deleted from `seat_reservations`.
- **Enforcement:** Explicit release endpoint or on-demand expiration.

---

### BR-011: Deterministic 100-Seat Uniform Capacity (Seat Availability)
- **Description:** Every train schedule in the system operates with a fixed, immutable capacity of exactly 100 seats, numbered consecutively from `1` to `100`.
- **Invariants:**
  - Valid seat numbers: integers $s \in [1, 100]$.
  - Seat class: Uniform single class (no Shovon vs AC pricing differentials in MVP).
  - Visual layout: 20 rows $\times$ 5 seats.
- **Enforcement:** Zod validation schema + MongoDB seed data constraints.

### BR-012: Real-Time Availability Mathematical Formula (Seat Availability)
- **Description:** The count of available seats for a train schedule is computed according to the formula:
  $$\text{Available Seats} = 100 - (\text{Active Holds} + \text{Confirmed Bookings})$$
- **Invariants:**
  - $\text{Active Holds}$: Count of `seat_reservations` where `status = 'HELD'` and `expiresAt > NOW()`.
  - $\text{Confirmed Bookings}$: Count of `seat_reservations` where `status = 'BOOKED'`.
  - When $\text{Available Seats} = 0$, schedule is flagged as "SOLD OUT" on search cards.
- **Enforcement:** MongoDB aggregation pipeline on `seat_reservations`.

### BR-013: No Artificial Per-Person Ticket Cap (Seat Availability)
- **Description:** A passenger may select and hold multiple available seats in a single checkout transaction up to the remaining capacity of the train.
- **Invariants:**
  - Minimum seats per reservation: `1`.
  - Maximum seats per reservation: `100` (subject to remaining availability).
- **Enforcement:** Zod schema validation: `z.array(SeatSelectionSchema).min(1).max(100)`.

---

### BR-014: Hardware-Level Composite Unique Index Enforcement (Reservation Conflicts)
- **Description:** Double booking of any seat on any schedule is strictly prohibited and enforced at the database storage engine level.
- **Invariants:**
  - MongoDB `seat_reservations` collection contains a composite unique index:
    `@@unique([tripId, seatNumber])`
  - Prevents race conditions and phantom reads regardless of concurrent application instances.
- **Enforcement:** MongoDB Atlas index engine.

### BR-015: Concurrency Collision Error Mapping (Reservation Conflicts)
- **Description:** If two or more passengers concurrently attempt to hold the identical seat, exactly one transaction commits; all competing transactions must be cleanly intercepted and mapped to a `409 Conflict` HTTP response.
- **Invariants:**
  - Driver/ORM exception: Prisma `P2002` or MongoDB error `E11000`.
  - API response code: `409 Conflict`.
  - Error envelope code: `SEAT_ALREADY_RESERVED`.
  - User-facing message: *"One or more selected seats were just reserved by another passenger. Please select alternative seats."*
- **Enforcement:** Global Express error-handling middleware + repository error mapper.

### BR-016: Non-Overlapping Point-to-Point Journey Scope (Reservation Conflicts)
- **Description:** For the MVP, reservations span the full train run without intermediate station inventory segment reuse.
- **Invariants:**
  - A seat booked for schedule $S$ is reserved for the entire journey.
- **Enforcement:** Direct 1-to-1 relationship between schedule run and seat reservation.

### BR-017: Multi-Seat Transactional Atomicity (Reservation Conflicts)
- **Description:** When a passenger holds multiple seats (e.g. Seats #12, #13, #14), the reservation is strictly all-or-nothing.
- **Invariants:**
  - If any single seat in the batch experiences a conflict, the entire transaction rolls back; zero partial holds are committed.
- **Enforcement:** MongoDB multi-document ACID transaction.

---

### BR-018: MVP Final Sales Policy (Cancellation Rules)
- **Description:** For the MVP milestone, all confirmed ticket bookings are strictly final and non-refundable.
- **Invariants:**
  - No voluntary self-service cancellation by passengers.
  - The booking confirmation and digital ticket explicitly state: *"Non-refundable MVP ticket"*.
  - Any future phased cancellation rules (such as official BR time-slab deductions) are deferred and require formal Product Owner sign-off before implementation.
- **Enforcement:** System policy enforcement; absence of cancellation endpoint in passenger role.

### BR-019: Post-Expiration Payment 48-Hour Refund SLA (Cancellation Rules)
- **Description:** If a passenger completes payment after their 10-minute hold has expired, or if seats could not be confirmed upon payment callback, ticket issuance is aborted, a pending refund is recorded, and the user is presented with the approved SLA notice.
- **Invariants:**
  - API status code: `422 Unprocessable Entity`.
  - Error code: `SEAT_UNAVAILABLE_REFUND_PENDING`.
  - Mandatory Exact Message:
    > *"Ticket is not available anymore. Your money will be refunded in 48 hours."*
  - A payment document with status `REFUND_PENDING` and refund due date (`NOW() + 48 hours`) is saved to MongoDB.
  - Admin dashboard displays the refund in the operational refund monitoring queue.
- **Enforcement:** Payment simulation transactional validator.

### BR-020: Undefined Post-MVP Cancellation Policies Require PO Approval (Cancellation Rules)
- **Description:** Any cancellation policy beyond the MVP final-sales baseline (e.g. partial refund percentages, time slabs, cancellation charges) is formally categorized as undefined and blocked from implementation until explicitly approved by the Product Owner.
- **Invariants:**
  - System must not implement speculative cancellation logic.
  - Status: *Requires Product Owner Approval*.
- **Enforcement:** Architectural governance.

---

### BR-021: Strict Role-Based Access Control (Role Permissions)
- **Description:** System features and API endpoints are strictly governed by three mutually exclusive roles: `passenger`, `operator`, and `admin`.
- **Role Permissions:**
  | Resource / Action | Guest | Passenger | Operator | Admin |
  | :--- | :---: | :---: | :---: | :---: |
  | Search Trains & View Seat Map | Read | Read | Read | Read |
  | Hold Seats & Create Booking | - | Write | - | Write |
  | Complete Payment & View Own Ticket | - | Write / Read | - | Read |
  | View Assigned Schedules & Manifests | - | - | Read | Read |
  | Update Train Delays / Schedule Status | - | - | Write | Write |
  | Manage Stations, Trains, Routes | - | - | - | Full CRUD |
  | Manage Users & Assign Roles | - | - | - | Full CRUD |
  | View Global Audit Logs & Payments | - | - | - | Read |
- **Enforcement:** Express RBAC middleware (`requireRole('operator')`, `requireRole('admin')`).

### BR-022: Session Management via HTTP-Only Cookies (Role Permissions)
- **Description:** All authenticated sessions must be maintained using cryptographically signed, HTTP-only, `SameSite=Lax` cookies managed by Better Auth.
- **Invariants:**
  - Session tokens must NEVER be stored in `localStorage` or `sessionStorage`.
  - Client JavaScript has zero access to raw session secrets, preventing XSS-based token exfiltration.
- **Enforcement:** Better Auth cookie configuration.

### BR-023: Operator Operational Boundary (Role Permissions)
- **Description:** Operators are restricted to operational tasks for assigned train schedules and cannot alter commercial master data.
- **Invariants:**
  - Operators CANNOT add/delete stations, trains, routes, or base fares.
  - Operators CANNOT modify user roles or tamper with booking financial records.
  - Every schedule delay update must record the operator's user ID and timestamp in `audit_logs`.
- **Enforcement:** Express route authorization checks.

---

### BR-024: Strict Passenger Resource Ownership (Ownership Restrictions)
- **Description:** A passenger may only view, inspect, or interact with bookings and tickets where `booking.userId == req.user.id`.
- **Invariants:**
  - Insecure Direct Object Reference (IDOR) attempts (e.g. Passenger A requesting `/api/v1/bookings/:id` belonging to Passenger B) must be rejected with `404 Not Found` (to prevent resource existence disclosure) or `403 Forbidden`.
  - Admins retain read access to all bookings for customer support.
- **Enforcement:** Repository-level query scoping (`where: { id: bookingId, userId: req.user.id }`).

### BR-025: Last Administrator Protection (Ownership Restrictions)
- **Description:** The system must always retain at least one active user with role `admin`.
- **Invariants:**
  - Any administrative action attempting to delete, suspend, or demote the last remaining `admin` account is rejected with `400 Bad Request` (`CANNOT_DEMOTE_LAST_ADMIN`).
- **Enforcement:** User service admin-count validation check.
