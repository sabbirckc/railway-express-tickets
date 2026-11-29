# User Flows & Information Architecture

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Design Role:** Senior UI/UX Designer  
**Status:** Approved Design Baseline  
**Date:** 2026-11-29  

---

## 1. Information Architecture & Sitemap

```
                              ┌───────────────────────────────┐
                              │     Global Public Portal      │
                              └──────────────┬────────────────┘
                                             │
         ┌───────────────────────────────────┼───────────────────────────────────┐
         │                                   │                                   │
         ▼                                   ▼                                   ▼
┌─────────────────┐                 ┌─────────────────┐                 ┌─────────────────┐
│ Passenger Flow  │                 │  Auth Portals   │                 │   Admin Panel   │
├─────────────────┤                 ├─────────────────┤                 ├─────────────────┤
│ • Homepage      │                 │ • Login         │                 │ • Overview KPI  │
│ • Train Search  │                 │ • Register      │                 │ • Stations/Train│
│ • Results List  │                 │ • Session State │                 │ • Schedules/Trip│
│ • Seat Grid     │                 └─────────────────┘                 │ • Manifests     │
│ • Checkout      │                                                     │ • Payments Log  │
│ • Confirmation  │                                                     └─────────────────┘
│ • My Bookings   │
└─────────────────┘
```

---

## 2. Global Navigation Architecture

### 2.1 Passenger Navigation
- **Top Header Bar:**
  - Left: Brand Logo ("Railway Express" with Train icon) + Quick Search link.
  - Center: Main navigation links (`Book Tickets`, `Train Schedules`, `Live Train Status`).
  - Right:
    - *Unauthenticated:* `Login`, `Register` buttons.
    - *Authenticated:* User Avatar dropdown (`My Bookings`, `Profile`, `Logout`).
- **Footer:** Station directory links, terms of carriage, customer support helpline, Bangladesh Standard Time (BST) clock indicator.

### 2.2 Admin & Operator Navigation
- **Sidebar (Collapsible):**
  - Section 1: Dashboard (`Overview`, `Today's Departures`).
  - Section 2: Operations (`Passenger Manifests`, `Train Delay Controls`).
  - Section 3: Master Data (`Stations`, `Trains`, `Routes`, `Schedules`).
  - Section 4: Audit & Finance (`Booking Ledger`, `Payment Logs`).
- **Header:** Active role badge (`OPERATOR` / `ADMIN`), notification center, user menu.

---

## 3. Core User Flows

### Flow 1: Passenger Search, Seat Selection & Booking Journey

```mermaid
flowchart TD
    Start([User lands on Homepage]) --> Search[Enter Origin, Destination, Journey Date]
    Search --> SubmitSearch{Click Search Trains}
    
    SubmitSearch -->|Results Found| Results[Browse Available Trips Card List]
    SubmitSearch -->|No Trains| EmptySearch[Display Zero-State with Nearby Dates]
    EmptySearch --> Search
    
    Results --> SelectTrain[Click 'Select Seats' on chosen Trip]
    SelectTrain --> SeatMap[Interactive 100-Seat Grid View]
    
    SeatMap --> PickSeats[Click Available Seats - e.g. #14, #15]
    PickSeats --> EnterDetails[Input Passenger Names & Ages]
    EnterDetails --> ClickHold[Click 'Proceed to Checkout']
    
    ClickHold --> HoldReq{Backend: Atomic Hold}
    HoldReq -->|409 Conflict: Seat Taken| ConflictModal[Show Seat Collision Alert]
    ConflictModal --> SeatMap
    
    HoldReq -->|201 Created: Lock Acquired| Checkout[Checkout Page: 10-Minute Timer Starts]
    
    Checkout --> PayAction{Submit Payment}
    PayAction -->|Payment Succeeded| Confirm[Confirmation Page: Digital E-Ticket + PNR]
    PayAction -->|Hold Expired or Seat Taken| RefundScreen["Show Screen: Ticket is not available anymore. Your money will be refunded in 48 hours."]
    RefundScreen --> SearchAlternative["Click: Search Alternative Trains"]
    SearchAlternative --> Results
    PayAction -->|Simulated Failure| PayRetry[Show Payment Declined - Retry]
    PayRetry --> Checkout
    Confirm --> End([Download/Print E-Ticket])
```

---

### Flow 2: Passenger E-Ticket Retrieval & Booking History

```mermaid
flowchart TD
    Login[Passenger Logs In] --> Dashboard[User Dashboard]
    Dashboard --> ClickHistory[Click 'My Bookings']
    ClickHistory --> BookingList[Display Active & Past Bookings]
    BookingList --> SelectBooking[Click on Booking Card BK-8F12D4]
    SelectBooking --> TicketModal[Full E-Ticket Modal View]
    TicketModal --> Actions{User Action}
    Actions --> Print[Print Ticket Receipt]
    Actions --> Download[Save as PDF]
```

---

### Flow 3: Operator Schedule & Passenger Manifest Management

```mermaid
flowchart TD
    OpLogin[Operator Logs In] --> OpDash[Operator Dashboard]
    OpDash --> FilterTrips[Filter by Assigned Station / Date]
    FilterTrips --> SelectTrip[Select Trip: 701 Suborno Express]
    SelectTrip --> TripDetails[View Trip Overview: 84/100 Seats Occupied]
    
    TripDetails --> ActionChoice{Operator Action}
    ActionChoice --> ViewManifest[View Passenger Manifest Table]
    ActionChoice --> UpdateStatus[Update Operational Delay Status]
    
    ViewManifest --> ManifestTable[Table: Seat #, Passenger Name, Age, PNR, Contact]
    ManifestTable --> PrintManifest[Export/Print Gate Manifest]
    
    UpdateStatus --> DelayModal[Input Delay Minutes & Public Reason]
    DelayModal --> SaveStatus[Save: Status updated to 'DELAYED']
    SaveStatus --> Broadcast[Public Search Results instantly show Delay Banner]
```

---

## 4. Edge Case User Experience & Recovery Flows

| Scenario | UX Problem | User Experience & Recovery Flow |
| :--- | :--- | :--- |
| **Concurrent Seat Conflict (HTTP 409)** | Two users pick Seat #42 simultaneously. | A slide-down destructive alert modal appears: *"Seat #42 was just booked by another traveler. Please pick another seat."* The visual seat map refreshes silently and Seat #42 turns red/disabled. Selected unaffected seats remain highlighted. |
| **Checkout Timer Expiration** | 10 minutes elapse while the user is entering payment info. | At 01:00 remaining, timer pulses orange. At 00:00, an overlay modal locks the form: *"Your 10-minute reservation has expired. Seats have been returned to inventory."* Provides a primary button: `Pick Seats Again` which safely redirects to the seat map. |
| **Simulated Payment Failure** | User tests payment with failure toggle or bad card. | Inline card error toast: *"Payment could not be processed: Simulated Decline. Your seats remain held for the remaining time."* Form remains editable without losing passenger inputs. |
| **Zero Train Search Results** | No trains operate on selected date. | Friendly visual illustration of an empty track with text: *"No scheduled trains found between [Origin] and [Destination] on [Date]."* Displays smart pill buttons for `Next Day` or `Previous Day`. |
| **Network Interruption During Pay** | Network drops right after clicking Pay. | Full-screen offline detector banner. When connectivity returns, system automatically checks `GET /api/v1/bookings/:id`. If confirmed, smoothly transitions directly to the Confirmation screen. |
