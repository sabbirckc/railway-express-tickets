# MongoDB Indexing Strategy & Concurrency Tuning

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Database Platform:** MongoDB Atlas ONLY (WiredTiger Storage Engine)  
**ORM:** Prisma ORM (`provider = "mongodb"`)  
**Author:** Senior Database Architect  
**Status:** Architecture Baseline Submitted for Review  
**Date:** 2026-11-29  

---

## 1. Indexing Philosophy & Architectural Guidelines

In high-concurrency railway reservation systems, index design balances two opposing forces:
1. **Ultra-Fast Lookups:** Enabling passengers to search train schedules and view seat maps with $P_{95} \le 300\text{ ms}$.
2. **Minimal Write Amplification:** Every additional index adds overhead to `insert`, `update`, and `delete` operations. During high-demand ticket releases, excessive indexes degrade write throughput and increase lock wait times.

### 1.1 The ESR Rule (Equality, Sort, Range)
For compound indexes, fields are ordered strictly according to MongoDB's ESR standard:
- **Equality (`E`):** Fields queried by exact matches come first (e.g., `route_id`, `user_id`, `trip_id`).
- **Sort (`S`):** Fields used to order query results come second (e.g., `departure_time ASC`, `created_at DESC`).
- **Range (`R`):** Fields filtered by comparison operators (`>`, `<`, `between`) come last.

---

## 2. Comprehensive Index Matrix

| Collection | Index Name (Prisma) | Index Keys & Direction | Type | Query Pattern / Business Purpose |
| :--- | :--- | :--- | :---: | :--- |
| **`users`** | `users_email_key` | `{ email: 1 }` | **Unique** | Login and account lookup by email. |
| **`sessions`** | `sessions_token_key`| `{ token: 1 }` | **Unique** | Session validation on authenticated API requests. |
| **`stations`** | `stations_code_key` | `{ code: 1 }` | **Unique** | Station code lookup (e.g. `DA`, `CTG`). |
| **`trains`** | `trains_train_number_key` | `{ train_number: 1 }` | **Unique** | Train lookup by number (e.g. `701`). |
| **`coaches`** | `coaches_train_id_coach_number_key` | `{ train_id: 1, coach_number: 1 }` | **Unique** | Coach identification within a train set. |
| **`seats`** | `seats_coach_id_seat_number_key` | `{ coach_id: 1, seat_number: 1 }` | **Unique** | Seat lookup within a coach. |
| **`routes`** | `routes_origin_dest_idx` | `{ origin_station_id: 1, destination_station_id: 1 }` | Standard | Point-to-point route resolution. |
| **`route_stops`** | `route_stops_route_id_station_id_key` | `{ route_id: 1, station_id: 1 }` | **Unique** | Prevents duplicate station on a route. |
| **`fares`** | `fares_route_id_coach_type_key` | `{ route_id: 1, coach_type: 1 }` | **Unique** | Route fare lookup per coach class. |
| **`trips`** | `trips_route_id_departure_time_idx` | `{ route_id: 1, departure_time: 1 }` | **Compound** | **Train Search Query:** Optimizes search by route and departure timestamp. |
| **`seat_reservations`** | `seat_reservations_trip_id_seat_number_key` | `{ trip_id: 1, seat_number: 1 }` | **Unique** | **Concurrency Guard:** Physically prevents double-booking of any seat. |
| **`seat_reservations`** | `seat_reservations_booking_id_idx` | `{ booking_id: 1 }` | Standard | Retrieves all seats associated with a booking. |
| **`bookings`** | `bookings_booking_ref_key` | `{ booking_ref: 1 }` | **Unique** | PNR lookup for passenger ticket retrieval. |
| **`bookings`** | `bookings_user_id_created_at_idx` | `{ user_id: 1, created_at: -1 }` | **Compound** | **"My Bookings":** Loads passenger history sorted newest first. |
| **`bookings`** | `bookings_trip_id_status_idx` | `{ trip_id: 1, status: 1 }` | **Compound** | Manifest generation and trip occupancy counters. |
| **`payments`** | `payments_idempotency_key_key` | `{ idempotency_key: 1 }` | **Unique** | **Idempotency Guard:** Deduplicates network retries during checkout. |
| **`payments`** | `payments_transaction_ref_key` | `{ transaction_ref: 1 }` | **Unique** | Financial transaction audit and ledger reconciliation. |
| **`tickets`** | `tickets_ticket_number_key` | `{ ticket_number: 1 }` | **Unique** | Ticket inspection by ticket number. |
| **`tickets`** | `tickets_seat_reservation_id_key` | `{ seat_reservation_id: 1 }` | **Unique** | 1:1 mapping between seat reservation and ticket. |
| **`notifications`** | `notifications_user_id_is_read_idx` | `{ user_id: 1, is_read: 1 }` | **Compound** | Unread notification badges on passenger UI. |
| **`audit_logs`** | `audit_logs_entity_type_entity_id_created_at_idx` | `{ entity_type: 1, entity_id: 1, created_at: -1 }` | **Compound** | Entity history inspection sorted chronologically. |

---

## 3. Deep-Dive on Critical Performance & Concurrency Indexes

### 3.1 The Concurrency Lock: `seat_reservations (trip_id, seat_number)`
- **Underlying MongoDB Command:**
  ```javascript
  db.seat_reservations.createIndex({ trip_id: 1, seat_number: 1 }, { unique: true })
  ```
- **How It Protects the System:**
  When two requests execute concurrently, WiredTiger checks the unique B-tree index. If a document with matching `{ trip_id, seat_number }` already exists, MongoDB aborts the write and throws duplicate key error `E11000`.
- **Memory Footprint:** For 100 seats per trip, index entries are compact (an ObjectId is 12 bytes, an integer is 4 bytes). The entire seat index for 1,000 active trips fits in under $10\text{ MB}$ of RAM.

### 3.2 The Search Query Optimizer: `trips (route_id, departure_time)`
- **Query Pattern:**
  ```javascript
  db.trips.find({
    route_id: ObjectId("..."),
    departure_time: {
      $gte: ISODate("2026-12-05T00:00:00Z"),
      $lt: ISODate("2026-12-05T23:59:59Z")
    }
  }).sort({ departure_time: 1 })
  ```
- **Why It Follows the ESR Rule:**
  1. `route_id` is an **Equality** filter (comes first).
  2. `departure_time` is both the **Range** filter and the **Sort** order.
  3. This compound index provides an **index-covered scan** with zero in-memory sorting (`SORT_KEY_GENERATOR` overhead eliminated).

### 3.3 The Booking History Optimizer: `bookings (user_id, created_at)`
- **Query Pattern:**
  ```javascript
  db.bookings.find({ user_id: ObjectId("...") })
             .sort({ created_at: -1 })
             .skip(0)
             .limit(10)
  ```
- **Index Optimization:**
  With `{ user_id: 1, created_at: -1 }`, MongoDB scans the exact index leaf nodes matching `user_id` in reverse chronological order, satisfying the sort without memory buffering.

---

## 4. Evaluation of MongoDB TTL (Time-To-Live) Indexes

MongoDB supports automatic document expiration via TTL indexes:
```javascript
db.seat_reservations.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 })
```

### Architectural Analysis: Why TTL Alone is Insufficient for Railway Holds
1. **Background Thread Latency (The 60-Second Delay):**
   - In MongoDB, the TTL background task (`TTLMonitor`) runs only **once every 60 seconds**.
   - A 10-minute hold that should expire at `10:00.000` may physically remain in the collection until `10:59.999`.
   - If a new passenger attempts to book the seat at `10:15`, the unique index will still reject the insert because the TTL monitor hasn't purged the stale document yet.
2. **Our Solution: Hybrid Precision Model:**
   - **Real-Time Precision (On-Demand Clean-and-Insert):** The application layer executes `deleteMany({ tripId, seatNumber, status: 'HELD', expiresAt: { $lte: new Date() } })` immediately before inserting the new hold (see ADR-008). This provides **sub-millisecond accuracy**.
   - **Background Sweeper (Optional TTL Index):** A TTL index on `{ expires_at: 1 }` can be added to passively clean up abandoned holds that were never re-booked, keeping the collection compact over time.

---

## 5. Atlas Working Set & Sizing Recommendations

- **RAM Residency:** All unique and compound indexes must fit comfortably within MongoDB Atlas RAM (`WiredTiger cache`).
- **Monitoring Alerts:** Configure Atlas metric alerts for:
  - `Cache Dirty Bytes > 20%`
  - `Scanned Objects / Returned Objects > 10` (Indicates unindexed or poorly indexed queries).
  - `Page Faults / sec > 100` (Indicates RAM working set exhaustion).

---

*This document establishes the official MongoDB Atlas index strategy. All index definitions are encoded in `docs/database/database-design.md` and will be pushed via `prisma db push` upon approval.*
