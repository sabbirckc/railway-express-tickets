# Visual Wireframes & Page Layouts

**System:** Production Railway Ticket Booking System (`railway-express-tickets`)  
**Design Role:** Senior UI/UX Designer  
**Status:** Approved Layout Baseline  
**Date:** 2026-11-29  

---

## 1. Passenger Experience Wireframes

### 1.1 Homepage & Train Search Hero

```
+-------------------------------------------------------------------------------------------------------+
|  [Logo] Railway Express           Book Tickets    Train Schedules    Live Status       [Login] [Register]  |
+-------------------------------------------------------------------------------------------------------+
|                                                                                                       |
|      FAST & RELIABLE RAILWAY TICKETING                                                                |
|      Book intercity train tickets in Bangladesh with instant seat reservations                        |
|                                                                                                       |
|   +-----------------------------------------------------------------------------------------------+   |
|   |  FROM                     TO                       JOURNEY DATE                  [Search]     |   |
|   |  [ Dhaka (Kamalapur) v ]  [ Chattogram v ]         [ 2026-12-05  (Cal) ]         [ FIND TRAINS]|  |
|   +-----------------------------------------------------------------------------------------------+   |
|                                                                                                       |
+-------------------------------------------------------------------------------------------------------+
|  [Featured Routes]                                                                                    |
|  +--------------------+  +--------------------+  +--------------------+  +------------------------+  |
|  | Dhaka - Chattogram |  | Dhaka - Sylhet     |  | Dhaka - Rajshahi   |  | Chattogram - Sylhet    |  |
|  | From BDT 450       |  | From BDT 380       |  | From BDT 420       |  | From BDT 510           |  |
|  +--------------------+  +--------------------+  +--------------------+  +------------------------+  |
+-------------------------------------------------------------------------------------------------------+
```

---

### 1.2 Search Results View

```
+-------------------------------------------------------------------------------------------------------+
|  Modify Search: [Dhaka (DA) -> Chattogram (CTG)] | [2026-12-05] | [Change Search]                      |
+-------------------------------------------------------------------------------------------------------+
|  Filters: [Departure: All v] [Price: Low-High v]               Found 3 Available Trains               |
|                                                                                                       |
|  +-------------------------------------------------------------------------------------------------+  |
|  | 701 - Suborno Express                                                   [84 Seats Available]   |  |
|  | 07:00 AM -----------------------(5h 15m)----------------------> 12:15 PM                        |  |
|  | Dhaka (Kamalapur)                                                Chattogram                        |  |
|  | Base Fare: BDT 450.00 / seat                     Single Class            [ SELECT SEATS (100) ]|  |
|  +-------------------------------------------------------------------------------------------------+  |
|                                                                                                       |
|  +-------------------------------------------------------------------------------------------------+  |
|  | 787 - Sonar Bangla Express                                              [12 Seats Available]   |  |
|  | 04:30 PM -----------------------(5h 10m)----------------------> 09:40 PM                        |  |
|  | Dhaka (Kamalapur)                                                Chattogram                        |  |
|  | Base Fare: BDT 480.00 / seat                     Single Class            [ SELECT SEATS (100) ]|  |
|  +-------------------------------------------------------------------------------------------------+  |
|                                                                                                       |
|  +-------------------------------------------------------------------------------------------------+  |
|  | 703 - Mahanagar Provati                                                 [ SOLD OUT (0/100) ]   |  |
|  | 07:45 AM -----------------------(6h 15m)----------------------> 02:00 PM                        |  |
|  | Dhaka (Kamalapur)                                                Chattogram                        |  |
|  | Base Fare: BDT 400.00 / seat                     Single Class            [ SOLD OUT - NO SEATS]|  |
|  +-------------------------------------------------------------------------------------------------+  |
+-------------------------------------------------------------------------------------------------------+
```

---

### 1.3 Coach & 100-Seat Selection Grid

```
+-------------------------------------------------------------------------------------------------------+
|  < Back to Search Results      701 - Suborno Express (Dhaka -> Chattogram) | 2026-12-05 | 07:00 AM     |
+-------------------------------------------------------------------------------------------------------+
|  Legend:  [   ] Available (White)    [///] Selected (Blue)    [===] Held (Amber)    [XXX] Booked (Gray)|
|                                                                                                       |
|  [ FRONT OF TRAIN / ENGINE DIRECTION -----------------------------------------------------> ]         |
|  +-------------------------------------------------------------------------------------------------+  |
|  | Row  | Window (A) | Aisle (B) |    AISLE    | Aisle (C) | Middle (D) | Window (E)                  |  |
|  |------+------------+-----------+-------------+-----------+------------+-----------------------------|  |
|  | R01  | [ 001 ]    | [ 002 ]   |             | [ 003 ]   | [ 004 ]    | [ 005 ]                     |  |
|  | R02  | [ 006 ]    | [ 007 ]   |             | [ 008 ]   | [ 009 ]    | [ 010 ]                     |  |
|  | R03  | [ 011 ]    | [ 012 ]   |             | [ 013 ]   | [///014///]| [///015///] <--- Selected   |  |
|  | R04  | [===016===]| [===017===|             | [ 018 ]   | [ 019 ]    | [ 020 ]                     |  |
|  | ...  | ...        | ...       |             | ...       | ...        | ...                         |  |
|  | R20  | [XXX096XXX]| [XXX097XXX|             | [ 098 ]   | [ 099 ]    | [ 100 ]                     |  |
|  +-------------------------------------------------------------------------------------------------+  |
|                                                                                                       |
|  SELECTED SEATS (2):  #14, #15                                                                        |
|  Fare Calculation:    2 seats x BDT 450.00 = BDT 900.00                                               |
|                                                                                                       |
|  [ Passenger Details Input ]                                                                          |
|  Passenger 1 (Seat #14): [ Full Name: Rahim Ahmed    ] [ Age: 32 ] [ Gender: Male v ]                 |
|  Passenger 2 (Seat #15): [ Full Name: Karim Ahmed    ] [ Age: 28 ] [ Gender: Male v ]                 |
|                                                                                                       |
|  [ CANCEL ]                                                          [ PROCEED TO CHECKOUT (BDT 900) ]|
+-------------------------------------------------------------------------------------------------------+
```

---

### 1.4 Checkout Page with 10-Minute Hold Countdown

```
+-------------------------------------------------------------------------------------------------------+
|  CHECKOUT & PAYMENT                                                                                   |
+-------------------------------------------------------------------------------------------------------+
|  [!] TIME REMAINING TO COMPLETE PAYMENT:  [ 08:42 ]  (10-minute hold active)                          |
+-------------------------------------------------------------------------------------------------------+
|  ORDER SUMMARY                                  |  PAYMENT METHOD (Simulated Gateway)                 |
|  Train: 701 - Suborno Express                   |                                                     |
|  Date:  2026-12-05 (07:00 AM)                   |  (o) Simulated Card Payment (Instant Test)          |
|  Route: Dhaka -> Chattogram                     |                                                     |
|  Seats: #14 (Rahim), #15 (Karim)                |  Card Number:                                       |
|  ---------------------------------------------  |  [ 4242 •••• •••• 4242                      ]       |
|  Subtotal (2 seats):               BDT 900.00   |  Exp: [ 12 / 28 ]         CVC: [ 123 ]              |
|  Service Fee:                      BDT   0.00   |                                                     |
|  TOTAL PAYABLE:                    BDT 900.00   |  Simulation Mode:                                   |
|                                                 |  [ ] Simulate Payment Failure (Test decline flow)   |
|                                                 |                                                     |
|                                                 |  [ PAY BDT 900.00 & CONFIRM TICKET ]                |
|                                                 |  [ Cancel Hold & Return to Search ]                 |
+-------------------------------------------------------------------------------------------------------+
```

---

### 1.5 Booking Confirmation & Digital E-Ticket View

```
+-------------------------------------------------------------------------------------------------------+
|  [v] BOOKING CONFIRMED! Your ticket has been issued successfully.               [PRINT TICKET] [SAVE] |
+-------------------------------------------------------------------------------------------------------+
|  +-------------------------------------------------------------------------------------------------+  |
|  |  BANGLADESH RAILWAYS - ELECTRONIC TICKET RECEIPT                       PNR: BK-8F12D4          |  |
|  |-------------------------------------------------------------------------------------------------|  |
|  |  TRAIN: 701 - Suborno Express                       CLASS: Standard (Uniform)                  |  |
|  |  DEPARTURE: 07:00 AM, 2026-12-05                    ORIGIN: Dhaka Kamalapur (DA)               |  |
|  |  ARRIVAL:   12:15 PM, 2026-12-05                    DESTINATION: Chattogram (CTG)              |  |
|  |-------------------------------------------------------------------------------------------------|  |
|  |  PASSENGER ROSTER:                                                                             |  |
|  |  1. Rahim Ahmed (Age: 32)      SEAT: 14             TICKET #: TKT-2026-001928                  |  |
|  |  2. Karim Ahmed (Age: 28)      SEAT: 15             TICKET #: TKT-2026-001929                  |  |
|  |-------------------------------------------------------------------------------------------------|  |
|  |  PAYMENT STATUS: PAID (Simulated)                   TOTAL AMOUNT: BDT 900.00                   |  |
|  |  TRANSACTION REF: TXN-SIM-2026-928192               DATE ISSUED: 2026-11-29 22:35 UTC          |  |
|  |                                                                                                 |  |
|  |  [ QR CODE PLACEHOLDER ]                            IMPORTANT NOTICE:                          |  |
|  |  [  ####  ##  ####     ]                            All sales are final. Please arrive at the  |  |
|  |  [  ##    ##    ##     ]                            station 30 minutes prior to departure.     |  |
|  |  [  ####  ##  ####     ]                                                                       |  |
|  +-------------------------------------------------------------------------------------------------+  |
+-------------------------------------------------------------------------------------------------------+
```

---

## 2. Admin & Operator Experience Wireframes

### 2.1 Admin Dashboard (Overview & KPI Metrics)

```
+-------------------------------------------------------------------------------------------------------+
|  Railway Admin Portal            [Notifications (3)]  [Role: SYSTEM_ADMIN]  [Farhana (Logout)]        |
+-------------------------------------------------------------------------------------------------------+
|  [Sidebar]       |  DASHBOARD OVERVIEW                                                                |
|  (o) Dashboard   |  +-------------------+  +-------------------+  +-------------------+  +----------+ |
|  - Stations      |  | ACTIVE TRAINS     |  | TODAY'S BOOKINGS  |  | TOTAL SEATS SOLD  |  | REVENUE  | |
|  - Trains        |  | 12 Trains         |  | 184 Bookings      |  | 420 Seats         |  | BDT 189K | |
|  - Routes        |  +-------------------+  +-------------------+  +-------------------+  +----------+ |
|  - Schedules     |                                                                                    |
|  - Manifests     |  TODAY'S OPERATIONAL DEPARTURES                                                    |
|  - Payments      |  +-------------------------------------------------------------------------------+ |
|                  |  | Train # | Train Name      | Route      | Departure | Booked/Cap | Status      | |
|                  |  |---------+-----------------+------------+-----------+------------+-------------| |
|                  |  | 701     | Suborno Express | DA -> CTG  | 07:00 AM  | 84 / 100   | [ON_TIME  v]| |
|                  |  | 787     | Sonar Bangla    | DA -> CTG  | 04:30 PM  | 98 / 100   | [DELAYED  v]| |
|                  |  | 709     | Parabat Express | DA -> SYL  | 06:20 AM  | 65 / 100   | [DEPARTED v]| |
|                  |  +-------------------------------------------------------------------------------+ |
+-------------------------------------------------------------------------------------------------------+
```

---

### 2.2 Operator Passenger Manifest View

```
+-------------------------------------------------------------------------------------------------------+
|  OPERATOR MANIFEST: 701 - Suborno Express (2026-12-05)                            [EXPORT CSV] [PRINT] |
+-------------------------------------------------------------------------------------------------------+
|  Trip Status: [ ON_TIME v ]   Total Occupancy: 84 / 100 Seats Confirmed   Origin: DA -> Dest: CTG     |
|                                                                                                       |
|  Search Passenger: [ Filter by Name, Seat #, or PNR...                              ]                 |
|  +-------------------------------------------------------------------------------------------------+  |
|  | Seat # | Passenger Name      | Age | Gender | PNR Reference | Ticket Number    | Contact Phone  |  |
|  |--------+---------------------+-----+--------+---------------+------------------+----------------|  |
|  | 01     | Tanvir Hossain      | 41  | Male   | BK-110291     | TKT-2026-001840  | +8801700000001 |  |
|  | 02     | Nusrat Jahan        | 36  | Female | BK-110291     | TKT-2026-001841  | +8801700000001 |  |
|  | ...    | ...                 | ... | ...    | ...           | ...              | ...            |  |
|  | 14     | Rahim Ahmed         | 32  | Male   | BK-8F12D4     | TKT-2026-001928  | +8801711000000 |  |
|  | 15     | Karim Ahmed         | 28  | Male   | BK-8F12D4     | TKT-2026-001929  | +8801711000000 |  |
|  +-------------------------------------------------------------------------------------------------+  |
+-------------------------------------------------------------------------------------------------------+
```

---

## 3. Mobile Viewport Layouts ($375\text{px}$ iPhone / Android)

```
+-----------------------------------+   +-----------------------------------+
| [=] Railway Express        [User] |   | < Back          Suborno (701)     |
+-----------------------------------+   +-----------------------------------+
| Book Intercity Train Tickets      |   | [ 08:42 remaining to pay ]        |
|                                   |   |                                   |
| FROM:                             |   | SEAT SELECTION (100 SEATS)        |
| [ Dhaka Kamalapur               v]|   | R01: [ 1 ][ 2 ]   [ 3 ][ 4 ][ 5 ] |
|                                   |   | R02: [ 6 ][ 7 ]   [ 8 ][ 9 ][ 10] |
| TO:                               |   | R03: [ 11][ 12]   [ 13][///][///] |
| [ Chattogram                    v]|   |                                   |
|                                   |   | Selected: #14, #15                |
| DATE:                             |   | Total: BDT 900.00                 |
| [ 2026-12-05                    v]|   |                                   |
|                                   |   | Passenger 1 (#14):                |
| [ SEARCH AVAILABLE TRAINS       ] |   | [ Name: Rahim Ahmed             ] |
+-----------------------------------+   | [ Age:  32                      ] |
| Featured: Dhaka -> CTG (BDT 450)  |   |                                   |
| Featured: Dhaka -> SYL (BDT 380)  |   | [ PROCEED TO CHECKOUT (BDT 900) ] |
+-----------------------------------+   +-----------------------------------+
```
