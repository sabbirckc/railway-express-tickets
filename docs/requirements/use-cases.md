# Use Case Specifications

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing  
**Author:** Senior Business Analyst, Product Owner, & QA Architect  
**Status:** Approved Specification (Stage 3.1)  
**Date:** 2026-11-30  

---

## 1. Actors and System Boundaries

### 1.1 Human Actors

| Actor | Role Definition | System Permissions & Scope |
| :--- | :--- | :--- |
| **Passenger** | End-user traveling via railway. Can search trains, select and hold seats, submit simulated payments, view confirmations, and manage personal bookings and tickets. | Public discovery endpoints; authenticated personal profile, seat holds, checkout, and own booking history (`booking.userId == req.user.id`). |
| **Operator** | Railway operations personnel assigned to specific trains and routes. Monitors station operations, inspects passenger manifests, and reports real-time schedule statuses. | Operational dashboard, assigned train and schedule views, passenger manifest inspection, and real-time delay/status updates. Cannot modify master catalog or user roles. |
| **Admin** | System administrator with full operational, master data, and user governance authority. | Full CRUD on stations, trains, coaches, seats, routes, schedules, fares, users, role assignment, and system-wide booking and payment audit logs. |
| **Guest / Anonymous User** | Unauthenticated site visitor. | Train search, schedule discovery, and visual seat availability map (read-only). Must authenticate before initiating a seat hold or checkout. |

### 1.2 External Systems & Automated Subsystems

| System | Classification | Operational Role |
| :--- | :--- | :--- |
| **Simulated Payment Provider** | Mock Gateway Integration | Emulates external payment provider behavior synchronously/asynchronously. Accepts payment attempts and deterministically returns `SUCCESS`, `DECLINED`, or `TIMEOUT`. |
| **System Clock / Expiration Evaluator** | Automated Time Service | Evaluates seat hold timeouts on-demand (`expiresAt <= NOW()`) during reservation lookups, seat hold acquisitions, and payment verification. |

---

## 2. Passenger Use Cases

### UC-001: Register Account
- **Primary Actor:** Guest / Passenger
- **Description:** A new passenger creates a personal account using their full name, email address, mobile number, and password.
- **Preconditions:** Guest is not logged into an existing session.
- **Trigger:** Guest navigates to `/register` and submits the registration form.
- **Main Success Scenario:**
  1. Passenger enters full name, valid email address, phone number (e.g. Bangladesh mobile format `+8801XXXXXXXXX`), and password (min 8 characters).
  2. Frontend validates form inputs using shared Zod schema (`RegisterInputSchema`).
  3. Frontend sends `POST /api/v1/auth/register` to the Express backend.
  4. Backend checks if the email is already registered in the user collection.
  5. Backend hashes the password using Argon2id/bcrypt.
  6. Backend creates user record with default role `passenger` and active status.
  7. Backend issues an HTTP-only, secure, `SameSite=Lax` session cookie via Better Auth.
  8. System returns `201 Created` with the authenticated user profile.
  9. Passenger is redirected to the dashboard or home page in an authenticated state.
- **Alternative Flows:**
  - *2a. Validation failure:* Frontend highlights invalid fields and blocks submission.
- **Exception Flows:**
  - *4a. Email already registered:* Backend returns `409 Conflict` with code `EMAIL_ALREADY_EXISTS`. Frontend displays an error: *"An account with this email already exists. Please log in."*
  - *5a. Database write failure:* Backend returns `500 Internal Server Error` with a generic safe error message.
- **Postconditions:** User record created in MongoDB Atlas; session created; authentication cookie set.
- **Related Business Rules:** `BR-021`, `BR-022`.

---

### UC-002: Login
- **Primary Actor:** Passenger (or any registered user)
- **Description:** A registered user authenticates with email and password to access protected resources.
- **Preconditions:** User has a registered account.
- **Trigger:** User navigates to `/login`, enters credentials, and submits.
- **Main Success Scenario:**
  1. User enters registered email and password.
  2. Frontend sends `POST /api/v1/auth/login` with credentials.
  3. Backend verifies credentials against stored hash.
  4. Backend creates a new session in MongoDB session collection.
  5. Backend attaches HTTP-only session cookie in the `Set-Cookie` header.
  6. Backend returns `200 OK` with user role and profile data.
  7. Frontend updates auth state and redirects to intended destination (or role-specific dashboard).
- **Alternative Flows:**
  - *7a. Redirect target present:* User was redirected to login from a checkout attempt; system redirects back to checkout.
- **Exception Flows:**
  - *3a. Invalid credentials:* Backend returns `401 Unauthorized` with code `INVALID_CREDENTIALS`. Frontend displays: *"Invalid email or password."*
  - *3b. Account suspended/deactivated:* Backend returns `403 Forbidden` with code `ACCOUNT_SUSPENDED`.
- **Postconditions:** User session persisted; secure cookie issued; role available in session.
- **Related Business Rules:** `BR-021`, `BR-022`.

---

### UC-003: Search Trains
- **Primary Actor:** Guest / Passenger
- **Description:** User searches for available train schedules by selecting an origin station, destination station, and journey date.
- **Preconditions:** Stations and schedules exist in the system catalog.
- **Trigger:** User enters search criteria on the home page or search bar and clicks "Search Trains".
- **Main Success Scenario:**
  1. User selects Origin Station (from autocomplete dropdown), Destination Station, and Journey Date.
  2. Frontend validates that Origin $\ne$ Destination and Journey Date is today or in the future.
  3. Frontend sends `GET /api/v1/schedules/search?originId=...&destinationId=...&date=YYYY-MM-DD`.
  4. Backend queries MongoDB for active trips operating between the stations on that date.
  5. For each schedule, backend computes real-time seat availability (`100 - (active holds + confirmed bookings)`).
  6. Backend returns `200 OK` with an array of train schedule cards.
  7. Frontend displays matching schedules with departure time, arrival time, duration, fare per seat, and remaining seats.
- **Alternative Flows:**
  - *6a. No trains found on date:* Backend returns `200 OK` with empty list `[]`. Frontend displays zero-state banner: *"No trains found for this route on the selected date"* and suggests nearby dates.
- **Exception Flows:**
  - *2a. Origin equals Destination:* Frontend displays validation error: *"Origin and destination stations must be different."*
  - *3a. Invalid date format or past date:* Backend returns `400 Bad Request` with code `VALIDATION_ERROR`.
- **Postconditions:** Schedule list rendered with live seat availability counters.
- **Related Business Rules:** `BR-011`, `BR-012`.

---

### UC-004: View Schedules
- **Primary Actor:** Guest / Passenger
- **Description:** User views full timetable and operating details for a specific train schedule.
- **Preconditions:** Schedule exists.
- **Trigger:** User clicks on a train card from search results or timetable list.
- **Main Success Scenario:**
  1. User selects a schedule from the list.
  2. Frontend sends `GET /api/v1/schedules/:scheduleId`.
  3. Backend fetches schedule, train details, route details, and current operational status.
  4. Backend returns `200 OK` with schedule payload.
  5. Frontend displays train number, departure station, arrival station, departure/arrival timestamps, base fare, and status (`SCHEDULED`, `DELAYED`, `DEPARTED`, `ARRIVED`).
- **Exception Flows:**
  - *3a. Schedule ID does not exist:* Backend returns `404 Not Found` with code `SCHEDULE_NOT_FOUND`.
- **Postconditions:** Schedule details presented to user.
- **Related Business Rules:** `BR-011`.

---

### UC-005: View Seat Availability
- **Primary Actor:** Guest / Passenger
- **Description:** User navigates to the visual seat map of a selected schedule to inspect which seats are available, held, or booked.
- **Preconditions:** Schedule exists and has not departed.
- **Trigger:** User clicks "Select Seats" on a train schedule card.
- **Main Success Scenario:**
  1. Frontend requests seat map via `GET /api/v1/schedules/:scheduleId/seats`.
  2. Backend performs on-demand expiration check, treating any `HELD` reservation with `expiresAt <= NOW()` as `AVAILABLE`.
  3. Backend queries MongoDB `seat_reservations` for the schedule.
  4. Backend generates the 100-seat map matrix (Seats 1 to 100), tagging each seat with status:
     - `AVAILABLE`: No active reservation exists.
     - `HELD`: Active hold (`expiresAt > NOW()`).
     - `BOOKED`: Confirmed booking.
  5. Backend returns `200 OK` with the 100-seat state array.
  6. Frontend renders visual 20-row grid displaying interactive seat buttons with color-coded states.
- **Exception Flows:**
  - *2a. Schedule already departed:* Backend returns `400 Bad Request` with code `SCHEDULE_DEPARTED`. Frontend renders read-only message: *"This train has already departed."*
- **Postconditions:** Visual seat map displayed with live occupancy states.
- **Related Business Rules:** `BR-008`, `BR-011`, `BR-012`.

---

### UC-006: Select Seats
- **Primary Actor:** Passenger (or Guest prior to checkout)
- **Description:** User interacts with the visual seat map to select one or more available seats.
- **Preconditions:** Visual seat map is displayed (UC-005).
- **Trigger:** User clicks on an available seat in the seat grid.
- **Main Success Scenario:**
  1. User clicks an `AVAILABLE` seat.
  2. Seat visually transitions to `SELECTED` state with highlight styling.
  3. Total fare summary updates dynamically on the checkout pane (`selectedCount * baseFare`).
  4. User can deselect by clicking the selected seat again.
  5. User clicks "Proceed to Checkout".
- **Alternative Flows:**
  - *1a. User clicks `HELD` or `BOOKED` seat:* Seat is disabled and cannot be selected. Tooltip explains seat status.
- **Exception Flows:**
  - *5a. User clicks Proceed with 0 seats selected:* Frontend disables button and displays warning: *"Please select at least one seat to proceed."*
- **Postconditions:** Selected seat numbers staged in client memory for hold reservation.
- **Related Business Rules:** `BR-011`, `BR-013`.

---

### UC-007: Hold Seats (Temporary 10-Minute Hold)
- **Primary Actor:** Passenger
- **Description:** Passenger submits selected seat numbers to acquire a temporary 10-minute hold reservation.
- **Preconditions:** Passenger is authenticated; seats are available; schedule departure is in the future.
- **Trigger:** Passenger submits passenger details and clicks "Reserve & Pay" on checkout.
- **Main Success Scenario:**
  1. Passenger enters passenger name and age for each selected seat.
  2. Frontend sends `POST /api/v1/bookings` with payload `{ scheduleId, seats: [{ seatNumber, passengerName, passengerAge }] }`.
  3. Backend authenticates request using session cookie (`req.user`).
  4. Backend runs an atomic database transaction (`prisma.$transaction`):
     - Cleans any expired holds (`status == 'HELD'` AND `expiresAt <= NOW()`) for the requested seats on this schedule.
     - Inserts reservation records into `seat_reservations` with `status: 'HELD'` and `expiresAt: NOW() + 10 minutes`.
     - Creates `booking` record with `status: 'PENDING'`, `totalAmount`, and linked passenger details.
  5. Composite unique index `@@unique([tripId, seatNumber])` verifies no competing reservation exists.
  6. Backend returns `201 Created` with booking reference, booking ID, and expiration timestamp (`expiresAt`).
  7. Frontend initiates a visible 10-minute countdown timer and transitions to payment view.
- **Alternative Flows:**
  - *2a. Unauthenticated user:* System redirects to login, preserving selected seats in session storage.
- **Exception Flows:**
  - *4a. Concurrent hold collision:* Another passenger holds one of the requested seats concurrently. MongoDB throws unique constraint error (`E11000` / `P2002`). Backend catches error, rolls back transaction, and returns `409 Conflict` with code `SEAT_ALREADY_RESERVED` and conflicting seat numbers. Frontend notifies passenger: *"Seat(s) [X] were just held by another passenger. Please select another seat."*
  - *4b. Schedule not found:* Backend returns `404 Not Found`.
- **Postconditions:** Seats held in `seat_reservations` with status `HELD` and 10-minute TTL; booking created in `PENDING` status.
- **Related Business Rules:** `BR-001`, `BR-007`, `BR-008`, `BR-009`, `BR-014`, `BR-015`.

---

### UC-008: Complete Simulated Payment
- **Primary Actor:** Passenger
- **External System:** Simulated Payment Provider
- **Description:** Passenger selects a payment method on the simulated checkout interface and submits payment before the 10-minute timer expires.
- **Preconditions:** Booking is in `PENDING` status; hold has not expired (`expiresAt > NOW()`).
- **Trigger:** Passenger selects simulation outcome (Success, Fail, Delay) and clicks "Confirm Payment".
- **Main Success Scenario:**
  1. Passenger views 10-minute countdown timer, trip summary, passenger names, and total amount.
  2. Passenger selects simulated payment method (e.g. Card, bKash) and test outcome (`SUCCESS`).
  3. Frontend sends `POST /api/v1/payments/simulate` with `{ bookingId, paymentMethod, outcome: 'SUCCESS' }`.
  4. Backend executes verification inside a MongoDB transaction:
     - Verifies booking exists, belongs to `req.user.id`, and is in `PENDING` status.
     - Verifies `NOW() < booking.expiresAt`.
     - Verifies all associated `seat_reservations` remain `HELD`.
     - Records payment transaction with status `SUCCESS` and unique gateway transaction ID.
     - Transitions `seat_reservations` status from `HELD` to `BOOKED` (clearing `expiresAt`).
     - Transitions `booking` status from `PENDING` to `CONFIRMED`.
     - Generates unique PNR code (e.g. `BK-7F9A2B`) and digital ticket record.
  5. Backend returns `200 OK` with booking confirmation and ticket payload.
  6. Frontend redirects passenger to Confirmation Page (`/booking/confirmation/:bookingId`).
- **Alternative Flows:**
  - *2a. Simulated Payment Failure (`outcome: 'FAIL'`):*
    - Backend records payment status `FAILED`.
    - Hold remains active until 10-minute timer expires (or passenger explicitly cancels).
    - Backend returns `400 Bad Request` with code `PAYMENT_DECLINED`.
    - Frontend displays: *"Payment was declined by your provider. Please try again."*
- **Exception Flows:**
  - *4a. Hold Expired Prior to Payment (`NOW() >= booking.expiresAt`):*
    - Backend detects hold timeout.
    - Transitions booking status to `EXPIRED`.
    - Deletes or frees expired seat holds.
    - Queues a pending refund in the payments collection.
    - Returns `422 Unprocessable Entity` with code `SEAT_UNAVAILABLE_REFUND_PENDING` and exact message: *"Ticket is not available anymore. Your money will be refunded in 48 hours."*
    - Frontend renders notification banner with the exact message and presents a "Search Alternative Trains" button.
  - *4b. Duplicate Payment Submission:* Idempotency check detects payment already processed; returns cached `CONFIRMED` response.
- **Postconditions:** Booking confirmed; seats booked permanently; ticket generated; payment recorded.
- **Related Business Rules:** `BR-002`, `BR-005`, `BR-006`, `BR-010`, `BR-019`.

---

### UC-009: Receive Booking Confirmation
- **Primary Actor:** Passenger
- **Description:** Passenger views verified booking confirmation screen immediately following successful checkout.
- **Preconditions:** Booking status is `CONFIRMED`.
- **Trigger:** Redirected from successful payment completion (UC-008).
- **Main Success Scenario:**
  1. Frontend navigates to `/booking/confirmation/:bookingId`.
  2. Frontend requests confirmation details via `GET /api/v1/bookings/:bookingId`.
  3. Backend verifies user ownership (`booking.userId == req.user.id`) and returns booking object.
  4. Frontend displays:
     - Success banner with booking PNR reference.
     - Train name, number, departure time, and origin/destination stations.
     - Allocated seat numbers and passenger names.
     - Total fare paid, transaction ID, and timestamp.
     - "View E-Ticket" and "Download Receipt" action buttons.
- **Exception Flows:**
  - *3a. Booking not owned by user:* Backend returns `404 Not Found`.
- **Postconditions:** Confirmation presented; passenger provided access to ticket.
- **Related Business Rules:** `BR-002`, `BR-024`.

---

### UC-010: View Bookings (My Bookings)
- **Primary Actor:** Passenger
- **Description:** Passenger accesses their personal booking history to view upcoming and past journeys.
- **Preconditions:** Passenger is authenticated.
- **Trigger:** Passenger clicks "My Bookings" in navigation header.
- **Main Success Scenario:**
  1. Passenger navigates to `/my-bookings`.
  2. Frontend sends `GET /api/v1/bookings/my-bookings`.
  3. Backend queries MongoDB for all bookings where `userId == req.user.id`, sorted by `createdAt DESC`.
  4. Backend returns `200 OK` with paginated list of bookings.
  5. Frontend renders booking cards categorized into "Upcoming Journeys" and "Past Journeys", displaying PNR, journey date, train name, seats, status badge (`CONFIRMED`, `PENDING`, `EXPIRED`), and "View Ticket" button.
- **Alternative Flows:**
  - *4a. No bookings exist:* Frontend renders empty state: *"You have not booked any train tickets yet"* with a "Search Trains" CTA.
- **Exception Flows:**
  - *2a. Unauthenticated:* Backend returns `401 Unauthorized`. Frontend redirects to login.
- **Postconditions:** User booking list displayed.
- **Related Business Rules:** `BR-024`.

---

### UC-011: View Tickets (Digital E-Ticket)
- **Primary Actor:** Passenger
- **Description:** Passenger opens a full digital e-ticket suitable for mobile display or printing during onboard inspection.
- **Preconditions:** Booking status is `CONFIRMED`.
- **Trigger:** Passenger clicks "View Ticket" from confirmation page or My Bookings list.
- **Main Success Scenario:**
  1. Passenger navigates to `/tickets/:ticketId` (or `/bookings/:bookingId/ticket`).
  2. Frontend sends `GET /api/v1/tickets/:ticketId`.
  3. Backend verifies user ownership (`ticket.userId == req.user.id`) and fetches ticket, schedule, and passenger data.
  4. Backend returns `200 OK` with complete ticket payload.
  5. Frontend displays standardized digital ticket card with:
     - Official Railway Header
     - PNR / Ticket Number
     - QR code representation of verification payload
     - Journey details: Train name, train number, departure station/time, arrival station/time
     - Passenger table: Seat number, passenger name, passenger age
     - Payment details: Total fare, payment date, transaction reference
     - Print / Download PDF button.
- **Exception Flows:**
  - *3a. Unauthorized user:* Backend returns `404 Not Found` (or `403 Forbidden`).
  - *3b. Ticket not issued (e.g. unconfirmed booking):* Backend returns `400 Bad Request`.
- **Postconditions:** Digital proof of travel presented.
- **Related Business Rules:** `BR-002`, `BR-024`.

---

### UC-012: Cancel Booking (MVP Final Sales Policy & Placeholder)
- **Primary Actor:** Passenger
- **Description:** Passenger views the cancellation terms on their booking. Under MVP rules, ticket sales are strictly final and non-refundable.
- **Preconditions:** Booking is `CONFIRMED`.
- **Trigger:** Passenger views booking details and inspects cancellation options.
- **Main Success Scenario:**
  1. Passenger views booking details on `/my-bookings/:bookingId`.
  2. Interface displays cancellation policy banner: *"All ticket purchases are final and non-refundable per Railway Express MVP Terms of Carriage."*
  3. Cancel button is visibly disabled or displays an informational modal detailing the policy.
- **Alternative Flows (Future Post-MVP Expansion):**
  - *If tiered cancellation is enabled in a future release:* Passenger submits cancellation request prior to departure $\rightarrow$ system calculates time-slab deduction $\rightarrow$ releases seats $\rightarrow$ records refund. *(Marked as requiring Product Owner approval; see Section 4).*
- **Exception Flows:**
  - *N/A for MVP:* Cancellation requests via API `POST /api/v1/bookings/:bookingId/cancel` return `400 Bad Request` with code `CANCELLATION_NOT_PERMITTED`.
- **Postconditions:** Booking remains `CONFIRMED`; seats remain occupied.
- **Related Business Rules:** `BR-018`.

---

## 3. Operator Use Cases

### UC-013: View Operator Dashboard
- **Primary Actor:** Operator
- **Description:** Train operator accesses daily operational dashboard summarizing today's train runs, departures, and occupancy metrics.
- **Preconditions:** User is authenticated with role `operator` (or `admin`).
- **Trigger:** Operator navigates to `/operator/dashboard`.
- **Main Success Scenario:**
  1. Operator accesses dashboard.
  2. Frontend sends `GET /api/v1/operator/dashboard`.
  3. Backend verifies `req.user.role in ['operator', 'admin']`.
  4. Backend queries active schedules for today's date assigned to the operator's station or routes.
  5. Backend aggregates metrics: Total departures, on-time rate, average occupancy percentage.
  6. Backend returns `200 OK` with summary payload.
  7. Frontend displays KPI cards and today's schedule table.
- **Exception Flows:**
  - *3a. User is passenger:* Backend returns `403 Forbidden` with code `FORBIDDEN`. Frontend displays access denied screen.
- **Postconditions:** Operational dashboard rendered.
- **Related Business Rules:** `BR-021`, `BR-023`.

---

### UC-014: View Assigned Trains
- **Primary Actor:** Operator
- **Description:** Operator views the catalog of train profiles operating under their division or assigned schedules.
- **Preconditions:** Operator authenticated.
- **Trigger:** Operator selects "Assigned Trains" tab.
- **Main Success Scenario:**
  1. Frontend sends `GET /api/v1/operator/trains`.
  2. Backend returns list of active train profiles (Train Number, Name, Total Capacity 100).
  3. Frontend renders train profile list.
- **Postconditions:** Train fleet view displayed.
- **Related Business Rules:** `BR-023`.

---

### UC-015: View Assigned Schedules
- **Primary Actor:** Operator
- **Description:** Operator views upcoming schedules, departure times, and live occupancy counts for assigned runs.
- **Preconditions:** Operator authenticated.
- **Trigger:** Operator navigates to `/operator/schedules`.
- **Main Success Scenario:**
  1. Frontend sends `GET /api/v1/operator/schedules?date=YYYY-MM-DD`.
  2. Backend returns schedules with departure/arrival stations, times, operational status, and real-time booked seat counts (e.g. `84 / 100`).
  3. Frontend displays list with quick actions: "View Manifest" and "Update Delay".
- **Postconditions:** Schedules list presented with live occupancy.
- **Related Business Rules:** `BR-011`, `BR-023`.

---

### UC-016: View Passenger Manifest
- **Primary Actor:** Operator
- **Description:** Operator inspects or exports the complete official passenger manifest for a specific train schedule run.
- **Preconditions:** Operator authenticated; schedule exists.
- **Trigger:** Operator clicks "View Manifest" for a schedule.
- **Main Success Scenario:**
  1. Operator selects a schedule and clicks "Passenger Manifest".
  2. Frontend sends `GET /api/v1/operator/schedules/:scheduleId/manifest`.
  3. Backend verifies operator role and queries all confirmed booking passengers for the schedule.
  4. Backend orders passengers by assigned seat number (1 to 100).
  5. Backend returns `200 OK` with manifest payload containing:
     - Schedule Header: Train name, number, departure time, origin, destination.
     - Summary: Total confirmed passengers, vacant seats count.
     - Passenger Table: Seat number, passenger name, passenger age, PNR code, booking contact phone, booking status.
  6. Frontend displays manifest table with search/filter controls and a "Print / Export CSV" action.
- **Exception Flows:**
  - *2a. Unauthorized role:* Backend returns `403 Forbidden`.
  - *2b. Schedule not found:* Backend returns `404 Not Found`.
- **Postconditions:** Passenger manifest displayed and exportable.
- **Related Business Rules:** `BR-023`.

---

### UC-017: Update Train Delay Information
- **Primary Actor:** Operator (or Admin)
- **Description:** Operator updates operational train status (e.g. `DELAYED` by 25 minutes) to notify passengers and update schedules.
- **Preconditions:** Operator authenticated; schedule is active.
- **Trigger:** Operator clicks "Update Status" on a schedule.
- **Main Success Scenario:**
  1. Operator selects new operational status (`ON_TIME`, `DELAYED`, `DEPARTED`, `ARRIVED`) and enters delay minutes (e.g. `25`) and optional reason.
  2. Frontend sends `PATCH /api/v1/operator/schedules/:scheduleId/status` with `{ status, delayMinutes, remarks }`.
  3. Backend validates payload and updates schedule operational status in MongoDB.
  4. Backend creates an audit log record with operator user ID and timestamp.
  5. Backend returns `200 OK` with updated schedule object.
  6. Frontend updates schedule card to display badge: *"Delayed by 25 mins"*.
- **Exception Flows:**
  - *2a. Negative delay value or invalid status:* Backend returns `400 Bad Request`.
  - *2b. Unauthorized role:* Backend returns `403 Forbidden`.
- **Postconditions:** Schedule status updated; operational audit trail recorded.
- **Related Business Rules:** `BR-023`.

---

## 4. Admin Use Cases

### UC-018: Manage Stations
- **Primary Actor:** Admin
- **Description:** Admin creates, reads, updates, and deletes railway stations in the master catalog.
- **Preconditions:** Admin is authenticated (`req.user.role == 'admin'`).
- **Trigger:** Admin accesses `/admin/stations`.
- **Main Success Scenario:**
  1. Admin adds a new station with name, unique station code (e.g. `DA`), city, division, and coordinates.
  2. Frontend sends `POST /api/v1/admin/stations`.
  3. Backend verifies unique station code and persists record in MongoDB `stations` collection.
  4. Backend returns `201 Created`.
  5. Frontend updates station table.
- **Alternative Flows:**
  - *Admin edits/archives station:* Updates existing record via `PUT /api/v1/admin/stations/:id` or marks inactive.
- **Exception Flows:**
  - *3a. Duplicate station code:* Backend returns `409 Conflict` with code `DUPLICATE_STATION_CODE`.
  - *3b. Deleting station with active schedules:* Backend returns `400 Bad Request` with code `STATION_HAS_ACTIVE_SCHEDULES`.
- **Postconditions:** Master station catalog updated.
- **Related Business Rules:** `BR-021`.

---

### UC-019: Manage Trains
- **Primary Actor:** Admin
- **Description:** Admin configures train profiles, train numbers, and capacity settings.
- **Preconditions:** Admin authenticated.
- **Trigger:** Admin accesses `/admin/trains`.
- **Main Success Scenario:**
  1. Admin creates a new train profile: Train Number (e.g. `701`), Train Name (`Suborno Express`), and Capacity (`100`).
  2. Frontend sends `POST /api/v1/admin/trains`.
  3. Backend verifies unique train number and creates train record in MongoDB `trains` collection.
  4. Backend initializes uniform 100-seat configuration records.
  5. Backend returns `201 Created`.
- **Exception Flows:**
  - *3a. Duplicate train number:* Backend returns `409 Conflict`.
- **Postconditions:** Train fleet catalog updated.
- **Related Business Rules:** `BR-011`, `BR-021`.

---

### UC-020: Manage Coaches and Seats
- **Primary Actor:** Admin
- **Description:** Admin reviews uniform coach/seat configuration (100 seats, numbered 1 to 100) and marks specific seats for maintenance if necessary.
- **Preconditions:** Admin authenticated; train exists.
- **Trigger:** Admin opens coach view for a train profile.
- **Main Success Scenario:**
  1. Admin views the 100-seat layout for a train.
  2. Admin can toggle seat status (e.g. Active vs. Out of Service).
  3. Frontend sends `PATCH /api/v1/admin/trains/:trainId/seats`.
  4. Backend persists configuration changes.
- **Postconditions:** Train seat topology configured.
- **Related Business Rules:** `BR-011`, `BR-021`.

---

### UC-021: Manage Routes
- **Primary Actor:** Admin
- **Description:** Admin defines railway routes connecting origin station and destination station.
- **Preconditions:** Admin authenticated; stations exist.
- **Trigger:** Admin accesses `/admin/routes`.
- **Main Success Scenario:**
  1. Admin selects Origin Station, Destination Station, distance in km, and route code.
  2. Frontend sends `POST /api/v1/admin/routes`.
  3. Backend verifies origin $\ne$ destination and creates route record.
  4. Backend returns `201 Created`.
- **Postconditions:** Point-to-point route persisted.
- **Related Business Rules:** `BR-021`.

---

### UC-022: Manage Schedules
- **Primary Actor:** Admin
- **Description:** Admin schedules operational train runs by assigning a train to a route with departure/arrival timestamps and base fare.
- **Preconditions:** Admin authenticated; train and route exist.
- **Trigger:** Admin clicks "Create Schedule" on `/admin/schedules`.
- **Main Success Scenario:**
  1. Admin selects Train, Route, Departure Time, Arrival Time, and Base Fare.
  2. Frontend validates Arrival Time $>$ Departure Time.
  3. Frontend sends `POST /api/v1/admin/schedules`.
  4. Backend checks that the train is not double-scheduled during the overlapping time window.
  5. Backend creates schedule in `schedules` collection with initial status `SCHEDULED`.
  6. Backend returns `201 Created`.
- **Exception Flows:**
  - *4a. Train scheduling conflict:* Backend returns `409 Conflict` with code `TRAIN_SCHEDULE_OVERLAP`.
- **Postconditions:** New operational schedule created and available for passenger search.
- **Related Business Rules:** `BR-011`, `BR-021`.

---

### UC-023: Manage Fares
- **Primary Actor:** Admin
- **Description:** Admin updates default fare matrices or base fares for routes and schedules.
- **Preconditions:** Admin authenticated.
- **Trigger:** Admin navigates to `/admin/fares`.
- **Main Success Scenario:**
  1. Admin selects a route or schedule and adjusts the base fare (e.g. BDT 450 per seat).
  2. Frontend sends `PUT /api/v1/admin/fares`.
  3. Backend updates base fare, ensuring existing confirmed bookings retain their originally paid fare.
  4. Backend returns `200 OK`.
- **Postconditions:** Future bookings on the schedule adopt the updated fare.
- **Related Business Rules:** `BR-001`, `BR-021`.

---

### UC-024: Manage Users
- **Primary Actor:** Admin
- **Description:** Admin browses, filters, inspects, and manages user accounts.
- **Preconditions:** Admin authenticated.
- **Trigger:** Admin navigates to `/admin/users`.
- **Main Success Scenario:**
  1. Admin views paginated user list with full name, email, phone, role, status (`ACTIVE`, `SUSPENDED`), and created date.
  2. Admin can search by email or filter by role.
  3. Admin can suspend or reactivate an account via `PATCH /api/v1/admin/users/:userId/status`.
  4. Backend updates user status and revokes active sessions if suspended.
- **Postconditions:** User account status updated.
- **Related Business Rules:** `BR-021`, `BR-022`.

---

### UC-025: Assign Roles
- **Primary Actor:** Admin
- **Description:** Admin promotes or modifies a user's role to `operator` or `admin`.
- **Preconditions:** Admin authenticated; target user exists.
- **Trigger:** Admin clicks "Edit Role" on a user card.
- **Main Success Scenario:**
  1. Admin selects new role (`passenger`, `operator`, `admin`) for target user.
  2. Admin confirms role escalation dialog.
  3. Frontend sends `PATCH /api/v1/admin/users/:userId/role` with `{ role: 'operator' }`.
  4. Backend ensures at least one active `admin` account remains in the system.
  5. Backend updates user role in MongoDB and creates audit log.
  6. Backend returns `200 OK`.
- **Exception Flows:**
  - *4a. Attempting to demote last remaining admin:* Backend returns `400 Bad Request` with code `CANNOT_DEMOTE_LAST_ADMIN`.
- **Postconditions:** User role updated; permissions effective on next request.
- **Related Business Rules:** `BR-021`.

---

### UC-026: Monitor Bookings
- **Primary Actor:** Admin
- **Description:** Admin views system-wide booking transactions across all trains, schedules, and statuses.
- **Preconditions:** Admin authenticated.
- **Trigger:** Admin navigates to `/admin/bookings`.
- **Main Success Scenario:**
  1. Frontend sends `GET /api/v1/admin/bookings?status=...&date=...&page=1`.
  2. Backend returns paginated list of bookings with PNR, user details, schedule details, seat count, total amount, and status (`PENDING`, `CONFIRMED`, `EXPIRED`).
  3. Admin can inspect individual booking details, transaction logs, and passenger data.
- **Postconditions:** System-wide booking view accessible.
- **Related Business Rules:** `BR-021`.

---

### UC-027: Monitor Payments
- **Primary Actor:** Admin
- **Description:** Admin monitors all simulated payment transactions, gateway statuses, and pending refund queues.
- **Preconditions:** Admin authenticated.
- **Trigger:** Admin navigates to `/admin/payments`.
- **Main Success Scenario:**
  1. Frontend sends `GET /api/v1/admin/payments`.
  2. Backend returns payment logs including payment ID, booking PNR, amount, provider, status (`SUCCESS`, `FAILED`, `PENDING_REFUND`), and timestamp.
  3. Admin reviews pending refund queue (generated when payments occur on expired holds per UC-008).
  4. Admin can acknowledge or mark refunds as processed.
- **Postconditions:** Financial and refund queue visibility established.
- **Related Business Rules:** `BR-006`, `BR-019`, `BR-021`.
