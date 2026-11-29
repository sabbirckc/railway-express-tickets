# Railway Domain Models & Business Rules

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Operations & Commercial Policies (Bangladesh Railway Context)  
**Author:** Senior Business Analyst & Railway Domain Expert  
**Status:** Baseline Domain Specification  
**Date:** 2026-11-29  

---

## 1. Domain Taxonomy & Core Terminology

To establish unambiguous communication between domain experts and engineering teams, the following railway terminology applies across all database entities, API contracts, and user interfaces:

| Term / Abbreviation | Full Name / Concept | Domain Meaning |
| :--- | :--- | :--- |
| **PNR** | Passenger Name Record | A unique alpha-numeric booking locator assigned to a confirmed ticket (e.g., `BK-8B39F1`). Used for passenger lookups, manifest auditing, and physical ticket inspection. |
| **Schedule / Run** | Train Schedule | An individual calendar-dated operational instance of a train route from Origin to Destination on a specific date and time. |
| **Route** | Train Route | An ordered sequence of stations starting from Origin through zero or more Intermediate Stations to Destination. |
| **Segment / Leg** | Journey Segment | The track segment between any two consecutive or non-consecutive stations on a route (e.g., Leg $A \rightarrow B$, Leg $B \rightarrow C$, or Leg $A \rightarrow C$). |
| **Manifest** | Passenger Manifest | The official passenger roster generated for a train schedule listing every confirmed passenger, assigned seat, boarding station, and contact details. |
| **TTE** | Travelling Ticket Examiner | Onboard train conductor responsible for checking tickets against the manifest and inspecting passenger identity. |
| **Seat Hold** | Temporary Reservation Lock | A time-limited lock (10 minutes) placed on a seat during checkout to prevent concurrent double-booking while awaiting payment confirmation. |

---

## 2. Stations, Trains, and Network Topology

### 2.1 Representative Bangladesh Railway Corridors
In the real-world Bangladesh Railway (BR) network, trains operate across East Zone and West Zone networks connecting major metropolitan centers. Prominent intercity passenger routes include:

1. **Dhaka – Chattogram Corridor (East Zone):**
   - *Suborno Express (701 / 702):* Premier non-stop intercity express between Kamalapur (Dhaka) and Chattogram.
   - *Sonar Bangla Express (787 / 788):* Modern intercity express with limited stops (Biman Bandar, Dhaka).
   - *Mahanagar Provati / Godhuli (703 / 704):* Intercity service with key intermediate stops.
2. **Dhaka – Sylhet Corridor (East Zone):**
   - *Parabat Express (709 / 710):* Originating Dhaka (Kamalapur) via Airport, Bhairab Bazar, Brahmanbaria, Akhaura, Kulaura, to Sylhet.
   - *Upaban Express (739 / 740):* Night express with sleeper and chair coaches.
3. **Dhaka – Rajshahi Corridor (West Zone):**
   - *Padma Express (759 / 760)* & *Silk City Express (753 / 754):* Via Bangabandhu Bridge East/West, Ishwardi Bypass to Rajshahi.

### 2.2 Intermediate Stations & Stopover Topology
In real railway operations, a train stops at multiple scheduled stations. For example, the *Parabat Express* route topology:

```
[Kamalapur, Dhaka (Origin)] 
      │
      ▼ (25 min)
[Dhaka Airport (Biman Bandar)]
      │
      ▼ (1 hr 10 min)
[Bhairab Bazar Junction]
      │
      ▼ (35 min)
[Brahmanbaria]
      │
      ▼ (40 min)
[Akhaura Junction]
      │
      ▼ (1 hr 45 min)
[Kulaura Junction]
      │
      ▼ (55 min)
[Sylhet (Destination)]
```

### 2.3 MVP Scope Alignment (Architectural Simplification)
- **Point-to-Point Topology for MVP:** To satisfy the simple-to-medium project complexity target without inventory fragmentation, the MVP models schedules strictly as **direct point-to-point journeys** (Origin Station $\rightarrow$ Destination Station).
- Intermediate station boarding and segmented leg allocations are formally documented here for future expansion but deferred from the active MVP implementation.

---

## 3. Coaches & Seat Configurations

### 3.1 Official Bangladesh Railway Coach Classes
In verified Bangladesh Railway operations, trains consist of 10 to 18 coaches representing distinct fare classes:

| Class Code | Class Name | Description | Typical Coach Capacity |
| :--- | :--- | :--- | :--- |
| **S** | Shovon (শোভন) | Non-AC second class bench seating. Economical. | 70–80 seats |
| **S_CHAIR** | Shovon Chair (শোভন চেয়ার) | Non-AC individual bucket seats arranged in $2 \times 3$ or $2 \times 2$ rows. High demand. | 60–70 seats |
| **SNIGDHA** | Snigdha (স্নিগ্ধা) | AC Chair class. Reclining individual seats with air conditioning in $2 \times 2$ configuration. | 48–56 seats |
| **AC_S** | AC Seat (এসি সিট) | Daytime air-conditioned cabin seating. | 36–48 seats |
| **AC_B** | AC Berth (এসি বার্থ) | Nighttime sleeper cabin with upper and lower sleeping berths. | 24–36 berths |
| **F** | First Class (প্রথম শ্রেণী) | Non-AC cabin seating/sleeper berths. | 24–36 berths |

### 3.2 MVP Seat Configuration & Capacity Rules
- **Uniform Single Class:** No class divisions (no Shovon vs. Snigdha distinction).
- **Deterministic 100 Seats:** Every train is configured with exactly **100 seats**, numbered consecutively from `1` to `100`.
- **Standardized Grid Layout:** The visual client renders a uniform 20-row layout:
  - Rows 1 through 20.
  - 5 seats per row (Seat A, B, [Aisle], C, D, E or numbered sequentially $1 \dots 100$).
  - Eliminates the need for dynamic coach topology parsers while maintaining a realistic visual booking experience.

---

## 4. Journey-Segment Seat Availability Logic

### 4.1 The Segment Allocation Problem (Full Railway Theory)
In a multi-station route ($S_1 \rightarrow S_2 \rightarrow S_3 \rightarrow S_4$), seat availability is not a single integer counter. A seat is an asset that can be booked across discrete segments:

$$\text{Seat } k \text{ is available from } S_i \text{ to } S_j \iff \forall \text{ leg } l \in [S_i, S_j), \text{Seat } k \text{ is unreserved on leg } l$$

*Example:* If Passenger A books Seat #12 from Dhaka to Bhairab Bazar ($S_1 \rightarrow S_3$), Seat #12 becomes available again for Passenger B from Bhairab Bazar to Sylhet ($S_3 \rightarrow S_7$).

### 4.2 MVP Inventory Model (Point-to-Point Direct)
Under the approved MVP point-to-point model:
- A schedule represents the complete run from Station A to Station B.
- A seat reservation occupies the seat for the entire journey.
- **Availability Formula:**
  $$\text{Available Seats} = 100 - (\text{Active Holds} + \text{Confirmed Bookings})$$
- **Database Guarantee:**
  A composite database unique constraint `UNIQUE(schedule_id, seat_number)` on active reservations guarantees zero double-booking at the hardware storage engine level.

---

## 5. Booking and Payment Lifecycles

### 5.1 Formal Booking State Machine

```
              ┌─────────────────────────┐
              │       AVAILABLE         │
              └────────────┬────────────┘
                           │
             User selects seats & initiates
             POST /api/v1/bookings
                           │
                           ▼
              ┌─────────────────────────┐
   ┌─────────►│         PENDING         │
   │          │ (Seat Held for 10 mins) │
   │          └────────────┬────────────┘
   │                       │
   │          ┌────────────┴────────────┐
   │          │                         │
Payment fails │           Payment succeeds within
or cancelled  │           10-minute hold window
   │          │                         │
   │          ▼                         ▼
   │  ┌───────────────┐        ┌────────────────┐
   └──┤    EXPIRED    │        │   CONFIRMED    │
      │ (Seat Freed)  │        │ (Ticket Issued)│
      └───────────────┘        └────────────────┘
```

### 5.2 State Transition Invariants
1. **`AVAILABLE` $\rightarrow$ `PENDING` (Hold Created):**
   - Atomically records a booking with status `PENDING` and sets `expires_at = NOW() + 10 minutes`.
   - Inserts `booking_seats` records with `(schedule_id, seat_number)`.
   - Generates a pending order reference.
2. **`PENDING` $\rightarrow$ `CONFIRMED` (Payment Verified):**
   - Validates that `NOW() < expires_at` and current status is `PENDING`.
   - Records payment transaction identifier.
   - Transitions booking status to `CONFIRMED`.
   - Generates unique PNR string.
3. **`PENDING` $\rightarrow$ `EXPIRED` (Hold Timeout):**
   - Occurs when 10 minutes elapsed without successful payment.
   - The hold is released, freeing the seat for subsequent searches.
   - Attempts to pay for an `EXPIRED` booking are rejected with error code `BOOKING_HOLD_EXPIRED`.

---

## 6. Bangladesh Railway Policies: Verified Facts vs. Assumptions

To prevent fictitious rules and maintain full domain integrity, the following matrix distinguishes verified official Bangladesh Railway operational policies from project assumptions:

### 6.1 Verified Bangladesh Railway Commercial Policies (Official)

1. **Advance Booking Horizon:**
   - Intercity e-tickets on Bangladesh Railway (currently serviced via Rail Sheba / Shohoz-Synesis-Vincen JV) open **10 days in advance** at **8:00 AM BST** for Western Zone trains and **2:00 PM BST** for Eastern Zone trains.
2. **Quota & Identity Verification Rules:**
   - Every registered account must be verified against the National Identity (NID) database (Porichoy API) or Birth Registration Certificate (BRC) and paired with a biometrically registered mobile SIM.
   - Maximum purchase limit: An individual passenger may purchase a maximum of **4 tickets** per NID / per transaction.
   - Name on ticket must match the physical NID presented during onboard ticket checking.
3. **Official BR Cancellation & Refund Slabs:**
   - *More than 48 hours before departure:* Nominal service charge deducted (BDT 40–50 for non-AC, BDT 100 for AC).
   - *Between 48 hours and 24 hours before departure:* **25%** deduction from ticket base fare.
   - *Between 24 hours and 12 hours before departure:* **50%** deduction from ticket base fare.
   - *Between 12 hours and 6 hours before departure:* **75%** deduction from ticket base fare.
   - *Less than 6 hours before departure / after train departure:* **0% refund (strictly non-refundable)**.
   - Online service fee (Shohoz fee approx BDT 20–30) and gateway convenience fees are non-refundable under all circumstances.

### 6.2 Scoped Project Assumptions & MVP Deviations (Approved for Implementation)

1. **No Cancellations & No Refunds (Explicit MVP Rule):**
   - While official BR supports tiered refunds, this MVP explicitly excludes cancellations and refunds. All ticket sales are final.
2. **No Per-Person Ticket Limit:**
   - Official BR enforces a 4-ticket cap per NID. For the MVP, this limit is lifted; a passenger can book any number of available seats (up to 100).
3. **Capacity & Uniform Seating:**
   - Fixed at 100 seats per train, single class, flat fare. Real BR trains have multiple coaches and 600–1000+ multi-class seats.
4. **Point-to-Point Direct Routes Only:**
   - Real BR routes have intermediate stops. The MVP assumes direct non-stop routes between origin and destination stations.
5. **Simulated Payment Gateway:**
   - Real BR uses bKash, Nagad, Rocket, and local debit/credit card gateways. The MVP uses a mock payment provider with instant success/failure toggle.

---

## 7. Business Constraints and Edge Cases

| Edge Case / Scenario | Domain Risk | System Rule & Resolution |
| :--- | :--- | :--- |
| **Sub-Millisecond Concurrent Hold Attempt** | Two passengers attempt to hold Seat #42 at the identical millisecond. | The transaction isolation level in PostgreSQL coupled with `UNIQUE(schedule_id, seat_number)` guarantees that one transaction acquires the row and commits; the competing transaction catches the unique constraint violation and returns HTTP `409 Conflict` with a user-friendly message: *"Seat #42 has just been selected by another passenger."* |
| **Payment Submitted at Minute 10:01 (Hold Expired)** | Passenger leaves checkout screen open, completes payment after hold expired, while another user already held the seat. | The payment verification service detects `expires_at <= NOW()` or seat unavailability. It records a `PENDING` refund in the database (visible in Admin portal) and surfaces the exact customer notification: *"Ticket is not available anymore. Your money will be refunded in 48 hours."* with an immediate option to "Search Alternative Trains". |
| **Stale Search Results vs. Live Checkout** | Passenger saw 5 seats available on the search results page, but by the time they reached the seat map, those seats were reserved. | The seat map endpoint always queries live PostgreSQL inventory. The client seat map polls or refetches upon entry, displaying real-time `AVAILABLE`, `HELD`, and `BOOKED` statuses. |
| **All 100 Seats Sold Out** | High demand completely occupies train capacity. | The search results card immediately shows `0 Seats Available` and disables the "Select Seats" button. No waitlist (RAC) tickets are issued per MVP scope. |
| **Network Failure During Checkout** | Passenger clicks "Pay Now", payment succeeds at gateway, but client disconnects before confirmation screen loads. | The payment transaction uses an `Idempotency-Key`. When the user reconnects and visits their "My Bookings" page, the booking is already `CONFIRMED` with its unique PNR intact. |
| **Station Schedule Timezone Skew** | Client in UTC+6 vs server in UTC+0. | All timestamps for departures, arrivals, holds, and bookings are strictly stored and transmitted in ISO-8601 UTC with `TIMESTAMPTZ`. Frontend renders local Bangladesh Standard Time (BST, UTC+6). |

---

## 8. Deferred Domain Capabilities (Out of MVP Scope)

In compliance with the project directives, all domain ambiguities, advanced operational scenarios, and non-essential edge cases are formally categorized as **Out of Scope for the MVP** and deferred to future versions:

1. **Intermediate Segment Inventory:** Deferring multi-station stops and segment overlapping matrices. The MVP exclusively allocates inventory on direct point-to-point routes.
2. **Dynamic Schedule Recurrence Engines:** Deferring rule-based recurring timetable generators. The MVP operates with discrete schedule instances.
3. **Background Daemon Expiration Workers:** Deferring background worker daemons (e.g. BullMQ, Redis, or OS cron). The MVP enforces seat hold expirations on-demand during live queries (`expires_at < NOW()`).
4. **Onboard TTE Digital Inspection:** Deferring QR code scanner apps and onboard mobile check-in flows. The MVP provides operators a clean read-only passenger manifest view.
5. **Cancellations, Refunds, and Waitlists:** Deferring refund tier deductions, payment reversals, and waitlisting (RAC). All MVP bookings are strictly non-refundable and final.
6. **Government NID / SIM Verification Integration:** Deferring third-party Porichoy API / telecom biometric integrations. The MVP uses standard Better Auth authentication.

