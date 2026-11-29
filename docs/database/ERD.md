# Entity-Relationship Diagram (ERD) & Data Dictionary

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Database Engine:** PostgreSQL 16+  
**ORM:** Prisma  
**Author:** Senior PostgreSQL Database Architect  
**Status:** Approved Schema Specification  
**Date:** 2026-11-29  

---

## 1. Visual Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "places"
    USERS ||--o{ CANCELLATIONS : "initiates"
    USERS ||--o{ AUDIT_LOGS : "triggers"

    STATIONS ||--o{ ROUTES : "origin_of"
    STATIONS ||--o{ ROUTES : "destination_of"
    STATIONS ||--o{ ROUTE_STATIONS : "stop_at"
    STATIONS ||--o{ SEAT_RESERVATIONS : "boards_at"
    STATIONS ||--o{ SEAT_RESERVATIONS : "alights_at"

    TRAINS ||--o{ COACHES : "comprises"
    TRAINS ||--o{ TRIPS : "assigned_to"

    ROUTES ||--o{ ROUTE_STATIONS : "contains"
    ROUTES ||--o{ TRIPS : "governs"

    COACHES ||--|{ SEATS : "contains"

    TRIPS ||--o{ BOOKINGS : "booked_for"
    TRIPS ||--o{ SEAT_RESERVATIONS : "schedules"
    TRIPS ||--o{ TICKETS : "travels_on"

    BOOKINGS ||--|{ PASSENGERS : "registers"
    BOOKINGS ||--|{ SEAT_RESERVATIONS : "reserves"
    BOOKINGS ||--|| PAYMENTS : "billed_by"
    BOOKINGS ||--|{ TICKETS : "issues"
    BOOKINGS ||--o{ CANCELLATIONS : "cancels"

    PASSENGERS ||--|| SEAT_RESERVATIONS : "assigned_to"
    PASSENGERS ||--|| TICKETS : "named_on"

    SEATS ||--o{ SEAT_RESERVATIONS : "allocated_in"

    SEAT_RESERVATIONS ||--o| TICKETS : "generates"

    TICKETS ||--o| CANCELLATIONS : "voided_by"
    CANCELLATIONS ||--o| REFUNDS : "triggers"

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar phone
        varchar role
        timestamptz created_at
        timestamptz updated_at
    }

    STATIONS {
        uuid id PK
        varchar code UK
        varchar name
        varchar city
        varchar division
        timestamptz created_at
        timestamptz updated_at
    }

    TRAINS {
        uuid id PK
        varchar train_number UK
        varchar train_name
        int total_coaches
        int total_seats
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ROUTES {
        uuid id PK
        varchar name
        uuid origin_station_id FK
        uuid destination_station_id FK
        decimal total_distance_km
        timestamptz created_at
        timestamptz updated_at
    }

    ROUTE_STATIONS {
        uuid id PK
        uuid route_id FK
        uuid station_id FK
        int stop_sequence
        decimal distance_from_origin_km
        int dwell_time_minutes
    }

    COACHES {
        uuid id PK
        uuid train_id FK
        varchar coach_number
        varchar coach_type
        int total_seats
    }

    SEATS {
        uuid id PK
        uuid coach_id FK
        int seat_number
        varchar seat_label
        varchar seat_type
    }

    TRIPS {
        uuid id PK
        uuid train_id FK
        uuid route_id FK
        timestamptz departure_time
        timestamptz arrival_time
        decimal base_fare
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }

    BOOKINGS {
        uuid id PK
        varchar booking_ref UK
        uuid user_id FK
        uuid trip_id FK
        decimal total_amount
        varchar status
        timestamptz expires_at
        timestamptz created_at
        timestamptz updated_at
    }

    PASSENGERS {
        uuid id PK
        uuid booking_id FK
        varchar full_name
        int age
        varchar gender
        timestamptz created_at
    }

    SEAT_RESERVATIONS {
        uuid id PK
        uuid trip_id FK
        uuid seat_id FK
        uuid booking_id FK
        uuid passenger_id FK
        uuid from_station_id FK
        uuid to_station_id FK
        int from_sequence
        int to_sequence
        varchar status
        timestamptz expires_at
        timestamptz created_at
    }

    PAYMENTS {
        uuid id PK
        uuid booking_id FK, UK
        decimal amount
        varchar provider
        varchar status
        varchar transaction_ref UK
        varchar idempotency_key UK
        timestamptz created_at
        timestamptz updated_at
    }

    TICKETS {
        uuid id PK
        varchar ticket_number UK
        uuid booking_id FK
        uuid passenger_id FK
        uuid seat_reservation_id FK, UK
        uuid trip_id FK
        varchar qr_code_hash
        timestamptz issued_at
    }

    CANCELLATIONS {
        uuid id PK
        uuid ticket_id FK
        uuid booking_id FK
        uuid cancelled_by FK
        varchar reason
        timestamptz cancelled_at
    }

    REFUNDS {
        uuid id PK
        uuid cancellation_id FK, UK
        uuid booking_id FK
        decimal original_amount
        decimal deduction_amount
        decimal refund_amount
        varchar status
        varchar refund_transaction_ref
        timestamptz processed_at
    }

    AUDIT_LOGS {
        uuid id PK
        varchar entity_type
        uuid entity_id
        varchar action
        uuid performed_by FK
        jsonb old_values
        jsonb new_values
        timestamptz created_at
    }
```

---

## 2. Relational Cardinalities Matrix

| Parent Entity | Child Entity | Cardinality | Relationship Description | Cascade Rule |
| :--- | :--- | :---: | :--- | :--- |
| **`users`** | `bookings` | $1 : N$ | A user places zero or more bookings. | `RESTRICT` |
| **`stations`** | `routes` | $1 : N$ | A station serves as origin or destination for routes. | `RESTRICT` |
| **`stations`** | `route_stations` | $1 : N$ | A station appears on multiple route schedules. | `RESTRICT` |
| **`routes`** | `route_stations` | $1 : N$ | A route comprises an ordered sequence of stations. | `CASCADE` |
| **`trains`** | `coaches` | $1 : N$ | A train consists of one or more physical coaches. | `CASCADE` |
| **`coaches`** | `seats` | $1 : N$ | A coach contains individual seats. | `CASCADE` |
| **`trains`** | `trips` | $1 : N$ | A physical train is assigned to multiple trips. | `RESTRICT` |
| **`routes`** | `trips` | $1 : N$ | A route is traversed by multiple scheduled trips. | `RESTRICT` |
| **`trips`** | `bookings` | $1 : N$ | A trip accumulates customer bookings. | `RESTRICT` |
| **`trips`** | `seat_reservations`| $1 : N$ | A trip owns all seat inventory reservations. | `RESTRICT` |
| **`bookings`** | `passengers` | $1 : N$ | A booking registers one or more passengers. | `CASCADE` |
| **`bookings`** | `seat_reservations`| $1 : N$ | A booking reserves one or more seats. | `CASCADE` |
| **`bookings`** | `payments` | $1 : 1$ | A booking has exactly one payment ledger record. | `RESTRICT` |
| **`bookings`** | `tickets` | $1 : N$ | A confirmed booking generates confirmed tickets. | `RESTRICT` |
| **`tickets`** | `cancellations` | $1 : 0..1$ | A ticket may optionally be cancelled. | `RESTRICT` |
| **`cancellations`**| `refunds` | $1 : 0..1$ | A valid cancellation triggers a refund ledger. | `RESTRICT` |

---

## 3. Data Dictionary

### 3.1 `users`
Represents system actors (passengers, operators, administrators).
- `id` (`UUID`, PK): Globally unique user identifier.
- `email` (`VARCHAR(255)`, UK, NOT NULL): Normalized lowercase email address.
- `password_hash` (`VARCHAR(255)`, NOT NULL): Argon2id or bcrypt password hash.
- `full_name` (`VARCHAR(150)`, NOT NULL): User's legal name.
- `phone` (`VARCHAR(30)`, NULL): Contact telephone number.
- `role` (`VARCHAR(20)`, NOT NULL, DEFAULT `'passenger'`): RBAC role (`passenger`, `operator`, `admin`).
- `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `NOW()`).
- `updated_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `NOW()`).

### 3.2 `stations`
Catalog of geographical railway stations.
- `id` (`UUID`, PK).
- `code` (`VARCHAR(10)`, UK, NOT NULL): Uppercase station telegraph code (e.g., `DA`, `CTG`, `BBM`).
- `name` (`VARCHAR(100)`, NOT NULL): Official station name (e.g., "Dhaka Kamalapur").
- `city` (`VARCHAR(100)`, NOT NULL): Urban municipal center.
- `division` (`VARCHAR(50)`, NOT NULL): Administrative division (e.g., "Dhaka", "Chattogram").
- `created_at`, `updated_at` (`TIMESTAMPTZ`).

### 3.3 `trains`
Rolling stock locomotive and car set master records.
- `id` (`UUID`, PK).
- `train_number` (`VARCHAR(20)`, UK, NOT NULL): Official train number (e.g., `701`, `702`).
- `train_name` (`VARCHAR(100)`, NOT NULL): Commercial brand name (e.g., "Suborno Express").
- `total_coaches` (`INT`, NOT NULL, DEFAULT `1`): Number of physical coaches.
- `total_seats` (`INT`, NOT NULL, DEFAULT `100`): Fixed total seat inventory.
- `is_active` (`BOOLEAN`, NOT NULL, DEFAULT `TRUE`).
- `created_at`, `updated_at` (`TIMESTAMPTZ`).

### 3.4 `routes` & `route_stations`
Geographical sequence of railway line segments.
- `routes.id` (`UUID`, PK).
- `routes.name` (`VARCHAR(100)`, NOT NULL): E.g., "Dhaka-Chattogram Main Line".
- `routes.origin_station_id`, `destination_station_id` (`UUID`, FK).
- `route_stations.route_id` (`UUID`, FK), `station_id` (`UUID`, FK).
- `route_stations.stop_sequence` (`INT`, NOT NULL): 1-based stop index along the route.
- `route_stations.distance_from_origin_km` (`DECIMAL(6,2)`).
- `route_stations.dwell_time_minutes` (`INT`, DEFAULT `5`).

### 3.5 `coaches` & `seats`
Physical seating inventory hierarchy.
- `coaches.id` (`UUID`, PK), `train_id` (`UUID`, FK).
- `coaches.coach_number` (`VARCHAR(10)`, NOT NULL): Coach designation (e.g., "C1", "KA").
- `coaches.coach_type` (`VARCHAR(20)`, NOT NULL): `STANDARD`, `SHOVON_CHAIR`, `SNIGDHA`, `AC_BERTH`.
- `seats.id` (`UUID`, PK), `coach_id` (`UUID`, FK).
- `seats.seat_number` (`INT`, NOT NULL): Integer sequence 1..100.
- `seats.seat_label` (`VARCHAR(10)`, NOT NULL): E.g., "1", "2" or "A1".
- `seats.seat_type` (`VARCHAR(20)`, NOT NULL): `WINDOW`, `AISLE`, `MIDDLE`.

### 3.6 `trips` (Schedules)
A dated, operational run of a train over a route.
- `id` (`UUID`, PK).
- `train_id` (`UUID`, FK), `route_id` (`UUID`, FK).
- `departure_time` (`TIMESTAMPTZ`, NOT NULL): Scheduled origin departure.
- `arrival_time` (`TIMESTAMPTZ`, NOT NULL): Scheduled destination arrival.
- `base_fare` (`DECIMAL(10,2)`, NOT NULL): Seat fare in BDT.
- `status` (`VARCHAR(20)`, NOT NULL, DEFAULT `'SCHEDULED'`): `SCHEDULED`, `BOARDING`, `DEPARTED`, `ARRIVED`, `CANCELLED`.

### 3.7 `bookings`
Parent transaction grouping passenger reservations.
- `id` (`UUID`, PK).
- `booking_ref` (`VARCHAR(20)`, UK, NOT NULL): Human-readable PNR (e.g., `BK-89A1B2`).
- `user_id` (`UUID`, FK): Booking customer.
- `trip_id` (`UUID`, FK): Scheduled trip.
- `total_amount` (`DECIMAL(10,2)`, NOT NULL).
- `status` (`VARCHAR(20)`, NOT NULL, DEFAULT `'PENDING'`): `PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`.
- `expires_at` (`TIMESTAMPTZ`, NULL): 10-minute hold expiration boundary.

### 3.8 `seat_reservations`
The critical inventory lock entity.
- `id` (`UUID`, PK).
- `trip_id` (`UUID`, FK), `seat_id` (`UUID`, FK), `booking_id` (`UUID`, FK), `passenger_id` (`UUID`, FK).
- `from_station_id`, `to_station_id` (`UUID`, FK): Boarding and alighting stations.
- `from_sequence`, `to_sequence` (`INT`, NOT NULL): Stop sequence boundaries for segment overlap detection.
- `status` (`VARCHAR(20)`, NOT NULL, DEFAULT `'HELD'`): `HELD`, `CONFIRMED`, `RELEASED`.
- `expires_at` (`TIMESTAMPTZ`, NOT NULL): Holds older than `NOW()` are expired.

### 3.9 `payments`
Immutable financial transaction ledger.
- `id` (`UUID`, PK), `booking_id` (`UUID`, FK, UK).
- `amount` (`DECIMAL(10,2)`, NOT NULL).
- `provider` (`VARCHAR(50)`, NOT NULL): `SIMULATED`, `BKASH`, `STRIPE`.
- `status` (`VARCHAR(20)`, NOT NULL): `PENDING`, `COMPLETED`, `FAILED`.
- `transaction_ref` (`VARCHAR(100)`, UK, NOT NULL).
- `idempotency_key` (`VARCHAR(100)`, UK, NOT NULL).

### 3.10 `tickets`, `cancellations`, `refunds`
Proof of travel and lifecycle reversal entities.
- `tickets.ticket_number` (`VARCHAR(30)`, UK, NOT NULL): E.g., `TKT-2026-001928`.
- `tickets.qr_code_hash` (`VARCHAR(255)`): Cryptographic hash for verification.
- `cancellations.reason` (`VARCHAR(255)`), `cancellations.cancelled_at` (`TIMESTAMPTZ`).
- `refunds.deduction_amount`, `refunds.refund_amount` (`DECIMAL(10,2)`).
- `refunds.status` (`VARCHAR(20)`): `PENDING`, `PROCESSED`, `FAILED`.
