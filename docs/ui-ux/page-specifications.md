# Page Specifications & Screen Blueprints

**System:** Production Railway Ticket Booking System (`railway-express-tickets`)  
**Frontend Framework:** Next.js 15 App Router, React 19, Tailwind CSS, shadcn/ui  
**Author:** Senior UI/UX Designer & Frontend Architect  
**Status:** Approved Layout Specification  
**Date:** 2026-11-30  

---

## 1. Passenger Pages (13 Views)

### 1.1 Home & Hero Search (`/`)
- **Route:** `app/(passenger)/page.tsx`
- **Layout:** Full-width hero banner, centered search widget, featured routes carousel, recent announcements.
- **Wireframe (Desktop):**
  ```
  +-----------------------------------------------------------------------------------------------+
  | [Logo] Railway Express          Book Tickets    Train Schedules    Live Status  [Login] [Register] |
  +-----------------------------------------------------------------------------------------------+
  |                                                                                               |
  |     INTERCITY RAILWAY TICKET BOOKING                                                          |
  |     Reserve seats instantly with zero double-booking guarantee                                |
  |                                                                                               |
  |   +---------------------------------------------------------------------------------------+   |
  |   | FROM                     TO                      JOURNEY DATE             [Search]    |   |
  |   | [ Dhaka Kamalapur (DA) v][ Chattogram (CTG)    v][ 2026-12-05 (Cal)     ] [FIND TRAIN]|   |
  |   +---------------------------------------------------------------------------------------+   |
  |                                                                                               |
  +-----------------------------------------------------------------------------------------------+
  | POPULAR DIRECT ROUTES                                                                         |
  | +--------------------+ +--------------------+ +--------------------+ +--------------------+   |
  | | Dhaka - Chattogram | | Dhaka - Sylhet     | | Dhaka - Rajshahi   | | Chattogram - Sylhet|   |
  | | Fare: BDT 450.00   | | Fare: BDT 380.00   | | Fare: BDT 420.00   | | Fare: BDT 510.00   |   |
  | +--------------------+ +--------------------+ +--------------------+ +--------------------+   |
  +-----------------------------------------------------------------------------------------------+
  ```
- **Mobile ($375\text{px}$):** Search card stacks vertically into 3 dropdowns and full-width `[FIND TRAINS]` button.

---

### 1.2 Train Search Filter (`/search`)
- **Route:** `app/(passenger)/search/page.tsx`
- **Purpose:** Standalone search form with station autocomplete and recent route chips.

---

### 1.3 Search Results (`/search/results`)
- **Route:** `app/(passenger)/search/results/page.tsx`
- **Components:** Route query summary bar, departure time filter pills (`Morning`, `Afternoon`, `Evening`), list of `TripCard` components, seat availability badges (`"84 Seats Available"` or `"SOLD OUT"`).
- **Wireframe:**
  ```
  +-----------------------------------------------------------------------------------------------+
  | Route: Dhaka (DA) -> Chattogram (CTG) | Date: 2026-12-05 | 3 Trains Found      [Modify Search] |
  +-----------------------------------------------------------------------------------------------+
  | Filters: [All Departures v] [Price: Low-High v]                                               |
  |                                                                                               |
  | +-------------------------------------------------------------------------------------------+ |
  | | 701 - Suborno Express                                             [84 Seats Available]    | |
  | | 07:00 AM -----------------------(5h 15m)-----------------------> 12:15 PM                  | |
  | | Dhaka Kamalapur                                                   Chattogram                | |
  | | Fare: BDT 450.00 / seat               Single Class               [ SELECT SEATS (100) ]   | |
  | +-------------------------------------------------------------------------------------------+ |
  +-----------------------------------------------------------------------------------------------+
  ```

---

### 1.4 Train Details Modal / Page (`/trips/:id`)
- **Route:** `app/(passenger)/trips/[id]/page.tsx`
- **Components:** Train number, brand name, route distance in km, scheduled departure/arrival times, total coach capacity (100 seats), onboard amenities summary.

---

### 1.5 Seat Selection (100-Seat Interactive Grid) (`/trips/:id/seats`)
- **Route:** `app/(passenger)/trips/[id]/seats/page.tsx`
- **Components:** Interactive $20 \times 5$ seat grid, legend badges, live selected seat counter, dynamic fare calculator, passenger name and age input fields, `[PROCEED TO CHECKOUT]` CTA.
- **Wireframe:**
  ```
  +-----------------------------------------------------------------------------------------------+
  | < Back to Results     701 - Suborno Express | 2026-12-05 (07:00 AM)      [Fare: BDT 450/seat] |
  +-----------------------------------------------------------------------------------------------+
  | Legend: [ ] Available    [///] Selected    [===] Held (10m)    [XXX] Booked                   |
  |                                                                                               |
  | [ FRONT OF TRAIN / ENGINE ----------------------------------------------------------------> ] |
  | +-------------------------------------------------------------------------------------------+ |
  | | Row | Window (A) | Aisle (B) |   AISLE   | Aisle (C) | Middle (D) | Window (E)            | |
  | | R01 | [ 001 ]    | [ 002 ]   |           | [ 003 ]   | [ 004 ]    | [ 005 ]               | |
  | | R02 | [ 006 ]    | [ 007 ]   |           | [ 008 ]   | [ 009 ]    | [ 010 ]               | |
  | | R03 | [ 011 ]    | [ 012 ]   |           | [ 013 ]   | [///014///]| [///015///]           | |
  | | ... | ...        | ...       |           | ...       | ...        | ...                   | |
  | | R20 | [XXX096XXX]| [XXX097XXX|           | [ 098 ]   | [ 099 ]    | [ 100 ]               | |
  | +-------------------------------------------------------------------------------------------+ |
  |                                                                                               |
  | SELECTED: #14, #15 (2 Seats)  |  TOTAL: BDT 900.00                                            |
  | Passenger 1 (#14): [ Name: Rahim Ahmed             ] [ Age: 32 ] [ Gender: Male v ]          |
  | Passenger 2 (#15): [ Name: Karim Ahmed             ] [ Age: 28 ] [ Gender: Male v ]          |
  |                                                                                               |
  | [ CANCEL ]                                                  [ PROCEED TO CHECKOUT (BDT 900) ] |
  +-----------------------------------------------------------------------------------------------+
  ```

---

### 1.6 Checkout (`/checkout/:bookingId`)
- **Route:** `app/(passenger)/checkout/[bookingId]/page.tsx`
- **Components:** Sticky top 10-minute countdown bar (`[08:42]`), trip summary card, passenger roster summary, breakdown of base fare, and link to payment simulator.

---

### 1.7 Payment Simulation (`/checkout/:bookingId/pay`)
- **Route:** `app/(passenger)/checkout/[bookingId]/pay/page.tsx`
- **Components:** Simulated test card form (`4242••••••••4242`), simulate failure toggle checkbox (for QA verification), `[PAY BDT 900 & CONFIRM]` primary button.
- **Post-Expiration Handler:** If hold expired, displays:
  $$\text{"Ticket is not available anymore. Your money will be refunded in 48 hours."}$$
  with primary button: `[Search Alternative Trains]`.

---

### 1.8 Booking Confirmation (`/confirmation/:bookingRef`)
- **Route:** `app/(passenger)/confirmation/[bookingRef]/page.tsx`
- **Components:** Green success banner, PNR code (`BK-8F12D4`), travel summary, digital ticket with QR hash, passenger seat assignments, `[PRINT TICKET]` and `[SAVE AS PDF]` buttons.

---

### 1.9 My Bookings (`/my-bookings`)
- **Route:** `app/(passenger)/my-bookings/page.tsx`
- **Components:** Tabs (`Upcoming Trips`, `Past Journeys`), list of booking cards with status pills (`CONFIRMED`, `PENDING`), quick link to view full e-ticket.

---

### 1.10 Ticket Details & QR Receipt (`/tickets/:ticketNumber`)
- **Route:** `app/(passenger)/tickets/[ticketNumber]/page.tsx`
- **Components:** Official digital boarding pass view, high-contrast QR code display, passenger identity details, station reporting guidelines.

---

### 1.11 User Profile (`/profile`)
- **Route:** `app/(passenger)/profile/page.tsx`
- **Components:** Personal info form (Name, Email, Mobile Number), role badge (`PASSENGER`), account security settings.

---

### 1.12 Login (`/login`)
- **Route:** `app/(auth)/login/page.tsx`
- **Components:** Email and password input, Better Auth session login, link to registration, link to password recovery.

---

### 1.13 Registration (`/register`)
- **Route:** `app/(auth)/register/page.tsx`
- **Components:** Full name, email, phone number, password creation, terms agreement checkbox.

---

## 2. Operator Pages (4 Views)

### 2.1 Operator Dashboard (`/operator/dashboard`)
- **Route:** `app/(operator)/dashboard/page.tsx`
- **Components:** Assigned station selector, today's departure list, real-time occupancy meters (e.g. `84% Booked`), delayed train alerts.

### 2.2 Assigned Trains (`/operator/trains`)
- **Route:** `app/(operator)/trains/page.tsx`
- **Components:** Table of assigned locomotives and coach sets, operational status toggles (`ACTIVE`, `MAINTENANCE`).

### 2.3 Passenger Manifest (`/operator/trips/:id/manifest`)
- **Route:** `app/(operator)/trips/[id]/manifest/page.tsx`
- **Components:** Search/filter by Passenger Name or Seat #, full table: Seat #, Passenger Name, Age, Gender, PNR, Ticket #, Contact Mobile. Actions: `[EXPORT CSV]`, `[PRINT ROSTER]`.

### 2.4 Schedule Delay Management Modal (`/operator/trips/:id/delay`)
- **Route:** Dialog component in operator view.
- **Components:** Delay duration input (in minutes), delay reason dropdown (Signal, Weather, Mechanical), public announcement text box, `[BROADCAST DELAY]` action.

---

## 3. Admin Pages (10 Views)

### 3.1 Admin Dashboard (`/admin/dashboard`)
- **Route:** `app/(admin)/dashboard/page.tsx`
- **Components:** Metric KPI cards (Total Bookings Today, Revenue BDT, Active Trains, System Load), recent bookings stream.

### 3.2 Stations Management (`/admin/stations`)
- **Route:** `app/(admin)/stations/page.tsx`
- **Components:** Station catalog table (`Code`, `Name`, `City`, `Division`), `[+ Add Station]` modal form.

### 3.3 Trains Management (`/admin/trains`)
- **Route:** `app/(admin)/trains/page.tsx`
- **Components:** Train profile registry (`Train Number`, `Name`, `100 Seats`), active state toggle.

### 3.4 Coaches Configuration (`/admin/coaches`)
- **Route:** `app/(admin)/coaches/page.tsx`
- **Components:** Coach topology viewer, seat configuration inspector (Seats 1–100, Window/Aisle mapping).

### 3.5 Routes Management (`/admin/routes`)
- **Route:** `app/(admin)/routes/page.tsx`
- **Components:** Route list with origin/destination stations, distance in km, stopover sequence editor.

### 3.6 Schedules / Trips Management (`/admin/schedules`)
- **Route:** `app/(admin)/schedules/page.tsx`
- **Components:** Calendar date schedule creator, departure/arrival time picker, base fare setter, operational cancellation control.

### 3.7 Fares Management (`/admin/fares`)
- **Route:** `app/(admin)/fares/page.tsx`
- **Components:** Base fare matrix per route, currency formatting (`BDT`).

### 3.8 Users Management (`/admin/users`)
- **Route:** `app/(admin)/users/page.tsx`
- **Components:** User account registry, role assignment selector (`passenger` $\rightarrow$ `operator` $\rightarrow$ `admin`).

### 3.9 Bookings Audit (`/admin/bookings`)
- **Route:** `app/(admin)/bookings/page.tsx`
- **Components:** Global booking search by PNR, user, or date, status indicators (`CONFIRMED`, `EXPIRED`, `PENDING`).

### 3.10 Payments & 48-Hour Refunds Queue (`/admin/payments`)
- **Route:** `app/(admin)/payments/page.tsx`
- **Components:** Financial transaction ledger, table of queued 48-hour refunds (`status: 'PENDING'`, reason: `SEAT_UNAVAILABLE_AFTER_PAYMENT`), `[Process Refund]` manual resolution action.

---

*This document establishes the screen specifications and component blueprints across all 27 application pages.*
