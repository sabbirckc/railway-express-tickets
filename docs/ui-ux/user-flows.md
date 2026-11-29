# End-to-End User Experience Flows & Navigation Architecture

**System:** Production Railway Ticket Booking System (`railway-express-tickets`)  
**Role:** Senior UI/UX Designer & Frontend Architect  
**Status:** Approved Specification Baseline  
**Date:** 2026-11-30  

---

## 1. Primary Booking Experience User Flow

The complete passenger journey follows a linear, distraction-free conversion funnel:
$$\text{Search} \longrightarrow \text{Select Schedule} \longrightarrow \text{Select Seats} \longrightarrow \text{Hold Seats} \longrightarrow \text{Checkout} \longrightarrow \text{Simulated Payment} \longrightarrow \text{Confirmation} \longrightarrow \text{Ticket}$$

```mermaid
sequenceDiagram
    autonumber
    actor Passenger as Passenger
    participant Web as Next.js Web App (apps/web)
    participant API as Express API (apps/api)
    participant DB as MongoDB Atlas

    Note over Passenger,DB: Stage 1: Search & Discovery
    Passenger->>Web: 1. Enter Origin (DA), Destination (CTG), Date (2026-12-05)
    Web->>API: GET /api/v1/search/trips?originCode=DA&destinationCode=CTG&journeyDate=2026-12-05
    API->>DB: Query Trips + Calculate Available Seats
    DB-->>API: Active Trips
    API-->>Web: 200 OK (Trip Cards with Seat Counts)
    Web-->>Passenger: Render Search Results

    Note over Passenger,DB: Stage 2: Seat Selection (100-Seat Grid)
    Passenger->>Web: 2. Click "Select Seats" on Suborno Express (701)
    Web->>API: GET /api/v1/trips/:tripId/seats
    API->>DB: Live Seat Occupancy Matrix
    DB-->>API: 100 Seats (AVAILABLE, HELD, BOOKED)
    API-->>Web: 200 OK
    Web-->>Passenger: Render Interactive 20x5 Coach Grid
    Passenger->>Web: 3. Click Seat #14 and #15; Enter Passenger Names & Ages
    Passenger->>Web: 4. Click "Proceed to Checkout"

    Note over Passenger,DB: Stage 3: Atomic 10-Minute Hold
    Web->>API: POST /api/v1/reservations/hold (Seats: [14, 15], Idempotency-Key)
    API->>DB: Clean expired holds + Insert HELD documents
    alt Collision: Another User Took Seat
        DB-->>API: Duplicate Key E11000
        API-->>Web: 409 Conflict ("SEAT_ALREADY_HELD")
        Web-->>Passenger: Alert Modal: "Seat #14 was just taken. Please pick another."
    else Hold Acquired
        DB-->>API: Document Inserted (expiresAt = NOW + 10m)
        API-->>Web: 201 Created (BookingId, expiresAt)
        Web-->>Passenger: Redirect to Checkout (10-minute timer starts: 10:00)
    end

    Note over Passenger,DB: Stage 4: Checkout & Simulated Payment
    Passenger->>Web: 5. Review Order (BDT 900) & Click "Pay & Confirm"
    Web->>API: POST /api/v1/payments/checkout (BookingId, Idempotency-Key)
    API->>DB: Transaction: Verify expiresAt > NOW & update status to CONFIRMED
    alt Post-Expiration / Hold Expired
        API-->>Web: 422 Unprocessable ("SEAT_UNAVAILABLE_REFUND_PENDING")
        Web-->>Passenger: Message: "Ticket is not available anymore. Your money will be refunded in 48 hours."
        Passenger->>Web: Click "Search Alternative Trains" -> Back to Search
    else Payment Succeeded
        DB-->>API: Booking CONFIRMED + Tickets Generated + PNR Created
        API-->>Web: 200 OK (PaymentId, PNR, Ticket Numbers)
        Web-->>Passenger: Render Confirmation Page (Digital E-Ticket + QR Code)
    end
```

---

## 2. Edge Case Recovery Flows

### 2.1 Post-Expiration Refund Flow (The 48-Hour Message)

```mermaid
flowchart TD
    SubmitPay[Passenger clicks 'Pay BDT 900' at minute 10:01] --> CheckHold{Backend checks: expiresAt > NOW?}
    CheckHold -->|Expired| AbortTicket[Abort Ticket Generation]
    AbortTicket --> QueueRefund[Insert Refund Record: status = 'PENDING', reason = 'SEAT_UNAVAILABLE_AFTER_PAYMENT']
    QueueRefund --> Return422[API returns 422 SEAT_UNAVAILABLE_REFUND_PENDING]
    
    Return422 --> ShowMessage["Display Alert: 'Ticket is not available anymore. Your money will be refunded in 48 hours.'"]
    ShowMessage --> ActionChoice{Passenger Clicks}
    ActionChoice --> AltSearch["Button: 'Search Alternative Trains'"]
    AltSearch --> ReSearch[Redirect to /search/results with Origin & Destination preserved]
```

---

### 2.2 Concurrent Seat Hold Collision (HTTP 409 Conflict)

```mermaid
flowchart TD
    UserA[User A selects Seat #14] --> ClickHoldA[Clicks Proceed]
    UserB[User B selects Seat #14] --> ClickHoldB[Clicks Proceed simultaneously]
    
    ClickHoldA --> MongoIndex{MongoDB Unique Index: tripId + seatNumber}
    ClickHoldB --> MongoIndex
    
    MongoIndex -->|Wins Write Lock| UserASuccess[User A: 201 Created -> Proceeds to Checkout]
    MongoIndex -->|Duplicate Key E11000| UserBCollision[User B: 409 Conflict returned]
    
    UserBCollision --> CollisionModal[Display: 'Seat #14 was just taken by another passenger']
    CollisionModal --> RefreshMap[Seat #14 turns Gray/Booked, unaffected selections stay active]
```

---

## 3. Operator & Administrative Operational Flows

### 3.1 Operator Passenger Manifest & Delay Broadcast Flow

```mermaid
flowchart TD
    OpLogin[Operator logs into Dashboard] --> ViewTrips[View Assigned Today's Trips]
    ViewTrips --> SelectSuborno[Select: 701 Suborno Express]
    SelectSuborno --> OccupancyCheck[Check Live Occupancy: 84 / 100 Seats Confirmed]
    
    OccupancyCheck --> ActionFork{Operator Action}
    ActionFork --> Manifest[Click 'View Manifest']
    ActionFork --> Delay[Click 'Report Delay']
    
    Manifest --> ManifestTable[Table: Seat #, Passenger Name, Age, PNR, Ticket #, Mobile]
    ManifestTable --> PrintExport[Click 'Export CSV' or 'Print for Conductor']
    
    Delay --> InputMins[Input: 25 minutes delay + Announcement]
    InputMins --> PatchStatus[PATCH /api/v1/operator/trips/:id/status]
    PatchStatus --> BroadcastUI[Public Search & Live Status immediately shows 'DELAYED 25m']
```

---

### 3.2 Admin Master Data & Schedule Provisioning Flow

```mermaid
flowchart TD
    AdminLogin[Admin logs into Admin Portal] --> AdminNav{Admin Navigation}
    AdminNav --> Stations[Manage Stations]
    AdminNav --> Schedules[Manage Schedules]
    AdminNav --> Refunds[Review 48-Hour Refunds]
    
    Stations --> AddStation[Add Station: Code 'SYL', Name 'Sylhet Junction']
    Schedules --> AddTrip[Select Train '701', Route 'DA-CTG', Date '2026-12-06', Base Fare '450']
    AddTrip --> SaveTrip[Save: Trip is now active and searchable for booking]
    
    Refunds --> PendingList[View Queued Refunds: Seat Unavailable After Payment]
    PendingList --> MarkProcessed[Click 'Mark Refund Processed' after banking resolution]
```

---

## 4. Role-Based Navigation & Route Guards

| Route Prefix | Access Requirement | Unauthorized Behavior |
| :--- | :--- | :--- |
| `/(passenger)/*` (Search, Results, Details) | Public (Guest & Authenticated) | Always accessible. |
| `/checkout/*`, `/confirmation/*` | `passenger`, `admin` | Redirects to `/login` with return URL. |
| `/my-bookings`, `/profile` | `passenger`, `admin` | Redirects to `/login`. |
| `/operator/*` | `operator`, `admin` | Returns `403 Forbidden` / redirects to home. |
| `/admin/*` | Strictly `admin` | Returns `403 Forbidden` / redirects to home. |

---

*This document establishes the user flows, error recovery paths, and role-based navigation for Stage 7.*
