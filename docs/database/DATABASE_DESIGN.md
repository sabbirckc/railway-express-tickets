# PostgreSQL Database Architecture & Relational Design

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Database Engine:** PostgreSQL 16+  
**Architecture Role:** Senior PostgreSQL Database Architect  
**Status:** Approved Technical Design  
**Date:** 2026-11-29  

---

## 1. Relational Schema Architecture & DDL

The database schema is designed for strict ACID transaction boundaries, zero double-booking tolerance, and explicit integrity guarantees.

### 1.1 Core SQL DDL Definition

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- ============================================================================
-- 1. Identity & Stations
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL DEFAULT 'passenger' 
        CHECK (role IN ('passenger', 'operator', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_users_email_lower ON users (LOWER(email));

CREATE TABLE stations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(10) NOT NULL,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    division VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_stations_code_upper ON stations (UPPER(code));

-- ============================================================================
-- 2. Rolling Stock & Layouts
-- ============================================================================
CREATE TABLE trains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_number VARCHAR(20) NOT NULL,
    train_name VARCHAR(100) NOT NULL,
    total_coaches INT NOT NULL DEFAULT 1,
    total_seats INT NOT NULL DEFAULT 100,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_trains_number ON trains (train_number);

CREATE TABLE coaches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_id UUID NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
    coach_number VARCHAR(10) NOT NULL,
    coach_type VARCHAR(20) NOT NULL DEFAULT 'STANDARD'
        CHECK (coach_type IN ('STANDARD', 'SHOVON_CHAIR', 'SNIGDHA', 'AC_BERTH')),
    total_seats INT NOT NULL DEFAULT 100,
    CONSTRAINT uq_coach_train UNIQUE (train_id, coach_number)
);

CREATE TABLE seats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coach_id UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
    seat_number INT NOT NULL CHECK (seat_number BETWEEN 1 AND 100),
    seat_label VARCHAR(10) NOT NULL,
    seat_type VARCHAR(20) NOT NULL DEFAULT 'WINDOW'
        CHECK (seat_type IN ('WINDOW', 'AISLE', 'MIDDLE')),
    CONSTRAINT uq_seat_coach UNIQUE (coach_id, seat_number)
);

-- ============================================================================
-- 3. Routes & Stations Sequence
-- ============================================================================
CREATE TABLE routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    origin_station_id UUID NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    destination_station_id UUID NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    total_distance_km DECIMAL(6,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE route_stations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    stop_sequence INT NOT NULL,
    distance_from_origin_km DECIMAL(6,2) NOT NULL,
    dwell_time_minutes INT NOT NULL DEFAULT 5,
    CONSTRAINT uq_route_station UNIQUE (route_id, station_id),
    CONSTRAINT uq_route_sequence UNIQUE (route_id, stop_sequence)
);

-- ============================================================================
-- 4. Trips (Schedules)
-- ============================================================================
CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_id UUID NOT NULL REFERENCES trains(id) ON DELETE RESTRICT,
    route_id UUID NOT NULL REFERENCES routes(id) ON DELETE RESTRICT,
    departure_time TIMESTAMPTZ NOT NULL,
    arrival_time TIMESTAMPTZ NOT NULL,
    base_fare DECIMAL(10,2) NOT NULL CHECK (base_fare >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED'
        CHECK (status IN ('SCHEDULED', 'BOARDING', 'DEPARTED', 'ARRIVED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_trip_times CHECK (arrival_time > departure_time)
);
CREATE INDEX idx_trips_search ON trips (route_id, departure_time);

-- ============================================================================
-- 5. Bookings & Passengers
-- ============================================================================
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref VARCHAR(20) NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE RESTRICT,
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED')),
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_bookings_ref ON bookings (booking_ref);
CREATE INDEX idx_bookings_user ON bookings (user_id);
CREATE INDEX idx_bookings_trip ON bookings (trip_id);

CREATE TABLE passengers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    age INT NOT NULL CHECK (age BETWEEN 0 AND 120),
    gender VARCHAR(20) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 6. Seat Reservations (Concurrency & Occupancy Engine)
-- ============================================================================
CREATE TABLE seat_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE RESTRICT,
    seat_id UUID NOT NULL REFERENCES seats(id) ON DELETE RESTRICT,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    passenger_id UUID REFERENCES passengers(id) ON DELETE SET NULL,
    from_station_id UUID NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    to_station_id UUID NOT NULL REFERENCES stations(id) ON DELETE RESTRICT,
    from_sequence INT NOT NULL,
    to_sequence INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'HELD'
        CHECK (status IN ('HELD', 'CONFIRMED', 'RELEASED')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_station_seq CHECK (to_sequence > from_sequence)
);

-- Partial index for point-to-point locking
CREATE UNIQUE INDEX idx_active_seat_hold_point_to_point 
ON seat_reservations (trip_id, seat_id)
WHERE status IN ('HELD', 'CONFIRMED');

-- Exclusion constraint for multi-stop segment occupancy (Future-proof)
ALTER TABLE seat_reservations
ADD CONSTRAINT excl_seat_segment_overlap
EXCLUDE USING gist (
    trip_id WITH =,
    seat_id WITH =,
    int4range(from_sequence, to_sequence) WITH &&
)
WHERE (status IN ('HELD', 'CONFIRMED'));

-- ============================================================================
-- 7. Payments & Tickets
-- ============================================================================
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
    provider VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
    transaction_ref VARCHAR(100) NOT NULL,
    idempotency_key VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_payment_booking UNIQUE (booking_id),
    CONSTRAINT uq_payment_txn_ref UNIQUE (transaction_ref),
    CONSTRAINT uq_payment_idempotency UNIQUE (idempotency_key)
);

CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(30) NOT NULL,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    passenger_id UUID NOT NULL REFERENCES passengers(id) ON DELETE RESTRICT,
    seat_reservation_id UUID NOT NULL REFERENCES seat_reservations(id) ON DELETE RESTRICT,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE RESTRICT,
    qr_code_hash VARCHAR(255),
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ticket_number UNIQUE (ticket_number),
    CONSTRAINT uq_ticket_seat_res UNIQUE (seat_reservation_id)
);

-- ============================================================================
-- 8. Cancellations & Refunds
-- ============================================================================
CREATE TABLE cancellations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE RESTRICT,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    cancelled_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    reason VARCHAR(255),
    cancelled_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cancellation_id UUID NOT NULL REFERENCES cancellations(id) ON DELETE RESTRICT,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
    original_amount DECIMAL(10,2) NOT NULL,
    deduction_amount DECIMAL(10,2) NOT NULL,
    refund_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'PROCESSED', 'FAILED')),
    refund_transaction_ref VARCHAR(100),
    processed_at TIMESTAMPTZ,
    CONSTRAINT uq_refund_cancellation UNIQUE (cancellation_id)
);

-- ============================================================================
-- 9. Audit History
-- ============================================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_entity ON audit_logs (entity_type, entity_id);
```

---

## 2. Journey-Segment Occupancy & Mathematical Range Model

In advanced railway systems with intermediate stations ($S_1 \rightarrow S_2 \rightarrow S_3 \rightarrow S_4$), seat occupancy is modeled as a set of half-open integer ranges $[from\_seq, to\_seq)$:

$$\text{Collision between Reservation } A \text{ and Reservation } B \iff [from_A, to_A) \cap [from_B, to_B) \ne \emptyset$$

### 2.1 The PostgreSQL Exclusion Constraint
PostgreSQL's native `btree_gist` extension allows enforcing this mathematical invariant directly in the storage engine:
```sql
EXCLUDE USING gist (
    trip_id WITH =,
    seat_id WITH =,
    int4range(from_sequence, to_sequence) WITH &&
)
WHERE (status IN ('HELD', 'CONFIRMED'));
```
- If Passenger A books Dhaka (Stop 1) $\rightarrow$ Bhairab Bazar (Stop 3), the range $[1, 3)$ is reserved.
- Passenger B can book Bhairab Bazar (Stop 3) $\rightarrow$ Sylhet (Stop 6), because $[1, 3) \cap [3, 6) = \emptyset$.
- If Passenger C attempts to book Biman Bandar (Stop 2) $\rightarrow$ Brahmanbaria (Stop 4), $[2, 4) \cap [1, 3) = [2, 3) \ne \emptyset$. PostgreSQL immediately rejects Passenger C with an exclusion constraint violation.

*(Note: For the approved MVP baseline, direct point-to-point uses `from_sequence = 1` and `to_sequence = 2`, which simplifies to standard composite uniqueness while remaining 100% forward-compatible with multi-stop expansion).*

---

## 3. Temporary Seat Holds & Reservation Expiration

Seat reservation follows a two-phase commit pattern:

```
[Available Seat] 
      │
      ▼  (POST /api/v1/bookings)
[Hold Inserted: status = 'HELD', expires_at = NOW() + 10 mins]
      │
      ├──────────────────────────────┐
      │ Payment Succeeded            │ Hold Expired (>10 mins)
      ▼                              ▼
[status = 'CONFIRMED']        [On-Demand Release]
(Ticket Issued)               (status = 'RELEASED' or treated as expired)
```

### 3.1 On-Demand Query Semantics
Availability queries filter out active holds using the dynamic expiration predicate:
```sql
SELECT s.id, s.seat_number, s.seat_label
FROM seats s
WHERE s.coach_id = :coach_id
  AND s.id NOT IN (
      SELECT sr.seat_id
      FROM seat_reservations sr
      WHERE sr.trip_id = :trip_id
        AND (
            sr.status = 'CONFIRMED'
            OR (sr.status = 'HELD' AND sr.expires_at > NOW())
        )
  )
ORDER BY s.seat_number ASC;
```

---

## 4. Transaction Boundaries & Isolation Levels

### 4.1 Boundary 1: Seat Hold Creation (`createSeatHold`)
- **Isolation Level:** `READ COMMITTED` (sufficient due to row-level locks and unique constraints).
- **Atomic Operations:**
  1. Insert `bookings` record with `status = 'PENDING'` and `expires_at = NOW() + INTERVAL '10 minutes'`.
  2. For each requested seat: Insert `seat_reservations` with `status = 'HELD'`.
  3. Insert passenger placeholder records into `passengers`.
  4. Write audit record to `audit_logs`.
- If any seat triggers a unique constraint collision (`idx_active_seat_hold_point_to_point`), the entire transaction rolls back cleanly.

### 4.2 Boundary 2: Payment Confirmation (`confirmBooking`)
- **Isolation Level:** `READ COMMITTED`.
- **Atomic Operations:**
  1. Select booking row with `FOR UPDATE` to lock the booking:
     ```sql
     SELECT id, status, expires_at FROM bookings WHERE id = :booking_id FOR UPDATE;
     ```
  2. Validate `status = 'PENDING'` and `expires_at > NOW()`. If expired, throw `AppError`.
  3. Insert `payments` record with `status = 'COMPLETED'` and `idempotency_key`.
  4. Update `bookings` set `status = 'CONFIRMED'`.
  5. Update `seat_reservations` set `status = 'CONFIRMED'`.
  6. Insert `tickets` records for each passenger with unique ticket numbers.
  7. Insert `audit_logs` record.

---

## 5. Audit Logging Architecture

All financial and state transitions are tracked in the `audit_logs` table:

```sql
CREATE OR REPLACE FUNCTION log_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO audit_logs (entity_type, entity_id, action, old_values, new_values, created_at)
        VALUES (
            'BOOKING',
            NEW.id,
            'STATUS_CHANGE',
            jsonb_build_object('status', OLD.status, 'expires_at', OLD.expires_at),
            jsonb_build_object('status', NEW.status, 'expires_at', NEW.expires_at),
            NOW()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_booking_audit
AFTER UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION log_booking_status_change();
```

---

## 6. Physical Storage, Indexing & Connection Pooling

### 6.1 Indexing Matrix

| Table | Index Name | Columns / Type | Purpose |
| :--- | :--- | :--- | :--- |
| `users` | `idx_users_email_lower` | `LOWER(email)` / B-Tree | Case-insensitive login lookup |
| `stations` | `idx_stations_code_upper` | `UPPER(code)` / B-Tree | Station code dispatching |
| `trips` | `idx_trips_search` | `(route_id, departure_time)` / B-Tree | Schedule search optimization |
| `bookings` | `idx_bookings_ref` | `booking_ref` / B-Tree (Unique) | PNR search lookup |
| `seat_reservations` | `idx_active_seat_hold_point_to_point` | `(trip_id, seat_id)` / Partial Unique | Concurrency double-booking guard |
| `seat_reservations` | `excl_seat_segment_overlap` | `trip_id, seat_id, int4range` / GiST | Journey-segment overlap guard |
| `payments` | `uq_payment_idempotency` | `idempotency_key` / Unique | Safe payment network retries |

### 6.2 Connection Pooling Specifications
- **Pool Size:** `connection_limit = 20` per Node.js API instance.
- **Statement Timeout:** `statement_timeout = 5000` (5 seconds) to kill rogue runaway queries.
- **Idle In Transaction Timeout:** `idle_in_transaction_session_timeout = 3000` (3 seconds) to prevent unreleased row-level table locks.
- **Timezone:** Server and database strictly run on `UTC`. Local Bangladesh Standard Time (`UTC+6`) is computed at the presentation layer.

---

*This document establishes the official PostgreSQL schema design and transactional rules for the railway ticket booking system.*
