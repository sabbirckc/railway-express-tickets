# MongoDB Collection Specifications & Document Models

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Database Engine:** MongoDB Atlas (Replica Set)  
**ORM:** Prisma (`provider = "mongodb"`)  
**Author:** Senior Database Architect  
**Status:** Architecture Baseline Submitted for Review  
**Date:** 2026-11-29  

---

## 1. Collection Architecture Overview

In MongoDB, document modeling balances normalized references against embedded subdocuments. Our design strictly adheres to the rule: **Avoid unbounded embedded arrays.** High-velocity transactional entities (`seat_reservations`, `bookings`, `passengers`, `payments`, `tickets`) use separate collections to ensure sub-millisecond updates and eliminate write-lock contention.

```
┌────────────────────────────────────────────────────────┐
│                   MongoDB Collections                  │
├─────────────────────┬──────────────────┬───────────────┤
│ Identity & Auth     │ Master Network   │ Transactional │
├─────────────────────┼──────────────────┼───────────────┤
│ • users             │ • stations       │ • bookings    │
│ • sessions          │ • trains         │ • passengers  │
│ • accounts          │ • coaches        │ • seat_res    │
│ • verifications     │ • seats          │ • payments    │
│                     │ • routes         │ • tickets     │
│                     │ • route_stops    │ • notifs      │
│                     │ • trips          │ • audit_logs  │
│                     │ • fares          │               │
└─────────────────────┴──────────────────┴───────────────┘
```

---

## 2. Detailed Collection Specifications

### 2.1 `users`
Represents registered passengers, train operators, and system administrators.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `email`: `String` (Required, Unique, Lowercase)
  - `name`: `String` (Required, $2\dots150$ chars)
  - `email_verified`: `Boolean` (Default: `false`)
  - `image`: `String?` (Optional avatar URL)
  - `phone`: `String?` (Optional mobile number)
  - `role`: `String` (Enum: `"passenger"`, `"operator"`, `"admin"`, Default: `"passenger"`)
  - `created_at`, `updated_at`: `DateTime`
- **Embedding vs. Referencing:** Referenced by `bookings`, `sessions`, and `accounts`. Embedded references are avoided because booking history grows continuously.
- **Sample Document:**
  ```json
  {
    "_id": { "$oid": "656e1001a1b2c3d4e5f60001" },
    "email": "rahim.ahmed@example.com",
    "name": "Rahim Ahmed",
    "email_verified": true,
    "phone": "+8801711000000",
    "role": "passenger",
    "created_at": { "$date": "2026-11-29T20:00:00.000Z" },
    "updated_at": { "$date": "2026-11-29T20:00:00.000Z" }
  }
  ```

### 2.2 `sessions` & `accounts` (Better Auth Collections)
- **`sessions`:** Tracks active session tokens.
  - `_id`: `ObjectId`, `user_id`: `ObjectId`, `token`: `String` (Unique), `expires_at`: `DateTime`, `ip_address`: `String?`, `user_agent`: `String?`.
- **`accounts`:** Stores authentication credentials (passwords, OAuth tokens).
  - `_id`: `ObjectId`, `user_id`: `ObjectId`, `password`: `String?` (Argon2id/bcrypt hash).

### 2.3 `stations`
Geographical station registry.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `code`: `String` (Required, Unique, e.g. `"DA"`, `"CTG"`)
  - `name`: `String` (Required, e.g. `"Dhaka Kamalapur"`)
  - `city`: `String` (Required, e.g. `"Dhaka"`)
  - `division`: `String` (Required, e.g. `"Dhaka"`)
- **Sample Document:**
  ```json
  {
    "_id": { "$oid": "656e1002a1b2c3d4e5f60002" },
    "code": "DA",
    "name": "Dhaka Kamalapur",
    "city": "Dhaka",
    "division": "Dhaka",
    "created_at": { "$date": "2026-11-29T20:00:00.000Z" },
    "updated_at": { "$date": "2026-11-29T20:00:00.000Z" }
  }
  ```

### 2.4 `trains`, `coaches` & `seats`
Physical rolling stock topology.
- **`trains`:**
  - `_id`: `ObjectId`, `train_number`: `String` (Unique, e.g. `"701"`), `train_name`: `String` (`"Suborno Express"`), `total_seats`: `Int` (`100`), `is_active`: `Boolean`.
- **`coaches`:**
  - `_id`: `ObjectId`, `train_id`: `ObjectId`, `coach_number`: `String` (`"C1"`), `coach_type`: `String` (`"STANDARD"`), `total_seats`: `Int` (`100`).
  - Index: `@@unique([trainId, coachNumber])`.
- **`seats`:**
  - `_id`: `ObjectId`, `coach_id`: `ObjectId`, `seat_number`: `Int` ($1\dots100$), `seat_label`: `String` (`"14"`), `seat_type`: `String` (`"WINDOW"`, `"AISLE"`, `"MIDDLE"`).
  - Index: `@@unique([coachId, seatNumber])`.

### 2.5 `routes` & `route_stops`
Geographical route definitions and stopover sequence.
- **`routes`:**
  - `_id`: `ObjectId`, `name`: `String`, `origin_station_id`: `ObjectId`, `destination_station_id`: `ObjectId`, `total_distance_km`: `Float`.
- **`route_stops`:**
  - `_id`: `ObjectId`, `route_id`: `ObjectId`, `station_id`: `ObjectId`, `stop_sequence`: `Int` (1, 2, 3), `distance_from_origin_km`: `Float`, `dwell_time_minutes`: `Int`.
  - Indexes: `@@unique([routeId, stationId])`, `@@unique([routeId, stopSequence])`.

### 2.6 `fares`
Fare matrix rules per route and coach class.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `route_id`: `ObjectId` (FK to `routes`)
  - `coach_type`: `String` (`"STANDARD"`)
  - `base_fare_amount`: `Float` (e.g. `450.00`)
  - `currency`: `String` (`"BDT"`)
  - Index: `@@unique([routeId, coachType])`.

### 2.7 `trips` (Schedules)
Operational calendar train runs.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `train_id`: `ObjectId`, `route_id`: `ObjectId`
  - `departure_time`: `DateTime`, `arrival_time`: `DateTime`
  - `base_fare`: `Float`
  - `status`: `String` (`"SCHEDULED"`, `"BOARDING"`, `"DELAYED"`, `"DEPARTED"`, `"ARRIVED"`, `"CANCELLED"`)
  - `delay_minutes`: `Int` (Default: `0`)
  - Compound Index: `@@index([routeId, departureTime])`.

### 2.8 `seat_reservations` (Concurrency Engine)
Atomic seat inventory records.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `trip_id`: `ObjectId` (FK to `trips`)
  - `seat_id`: `ObjectId` (FK to `seats`)
  - `booking_id`: `ObjectId` (FK to `bookings`)
  - `passenger_id`: `ObjectId?` (FK to `booking_passengers`)
  - `seat_number`: `Int` ($1\dots100$)
  - `status`: `String` (`"HELD"` | `"CONFIRMED"`)
  - `expires_at`: `DateTime` (Hold expiration timestamp, e.g. $\text{NOW} + 10\text{m}$)
  - `created_at`: `DateTime`
- **Critical Concurrency Index:**
  ```prisma
  @@unique([tripId, seatNumber])
  ```
- **Sample Document:**
  ```json
  {
    "_id": { "$oid": "656e1003a1b2c3d4e5f60003" },
    "trip_id": { "$oid": "656e1004a1b2c3d4e5f60004" },
    "seat_id": { "$oid": "656e1005a1b2c3d4e5f60005" },
    "booking_id": { "$oid": "656e1006a1b2c3d4e5f60006" },
    "seat_number": 14,
    "status": "HELD",
    "expires_at": { "$date": "2026-11-29T23:45:00.000Z" },
    "created_at": { "$date": "2026-11-29T23:35:00.000Z" }
  }
  ```

### 2.9 `bookings` & `booking_passengers`
Parent customer orders and passenger rosters.
- **`bookings`:**
  - `_id`: `ObjectId` (PK)
  - `booking_ref`: `String` (Unique PNR, e.g. `"BK-8F12D4"`)
  - `user_id`: `ObjectId`, `trip_id`: `ObjectId`
  - `total_amount`: `Float`
  - `status`: `String` (`"PENDING"`, `"CONFIRMED"`, `"CANCELLED"`, `"EXPIRED"`)
  - `expires_at`: `DateTime?`
- **`booking_passengers`:**
  - `_id`: `ObjectId` (PK)
  - `booking_id`: `ObjectId` (FK)
  - `full_name`: `String` (`"Rahim Ahmed"`)
  - `age`: `Int` (`32`)
  - `gender`: `String?` (`"MALE"`)

### 2.10 `payments`
Immutable financial transaction ledger.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `booking_id`: `ObjectId` (Unique FK)
  - `amount`: `Float`
  - `provider`: `String` (`"SIMULATED"`)
  - `status`: `String` (`"PENDING"`, `"COMPLETED"`, `"FAILED"`)
  - `transaction_ref`: `String` (Unique, e.g. `"TXN-SIM-2026-928192"`)
  - `idempotency_key`: `String` (Unique UUID)
  - `created_at`, `updated_at`: `DateTime`

### 2.11 `tickets`
Digital proof of travel and QR hashes.
- **Fields:**
  - `_id`: `ObjectId` (PK)
  - `ticket_number`: `String` (Unique, e.g. `"TKT-2026-001928"`)
  - `booking_id`: `ObjectId`, `passenger_id`: `ObjectId`, `seat_reservation_id`: `ObjectId` (Unique), `trip_id`: `ObjectId`
  - `qr_code_hash`: `String?`
  - `issued_at`: `DateTime`

### 2.12 `notifications` & `audit_logs`
User alerts and operational compliance logging.
- **`notifications`:**
  - `_id`: `ObjectId`, `user_id`: `ObjectId`, `type`: `String`, `title`: `String`, `message`: `String`, `is_read`: `Boolean`.
- **`audit_logs`:**
  - `_id`: `ObjectId`, `entity_type`: `String` (`"BOOKING"`), `entity_id`: `String`, `action`: `String`, `performed_by`: `String?`, `old_values`: `String?` (JSON), `new_values`: `String?` (JSON), `created_at`: `DateTime`.

---

*This document defines the field schemas and normalization decisions across all 16 collections in the MongoDB database.*
