# MongoDB & Prisma Database Architecture Specification

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Database Platform:** MongoDB Atlas ONLY (Managed Replica Set)  
**ORM:** Prisma ORM (`provider = "mongodb"`)  
**Connection Protocol:** `MONGODB_URL` (Standard SRV Connection String)  
**Role:** Senior Database & Systems Architect  
**Status:** Architecture Baseline Submitted for Review  
**Date:** 2026-11-29  

---

## 1. Architectural Principles for MongoDB & Prisma

This database design adheres strictly to MongoDB-native document modeling principles and Prisma's MongoDB engine capabilities. **All SQL-specific database constructs (SQL DDL, table constraints, triggers, stored procedures, and PostgreSQL-specific extensions like `btree_gist`) are completely avoided.**

### 1.1 Core Engineering Principles

1. **MongoDB Atlas Replica Set as Default:**
   - Multi-document transactions (`prisma.$transaction(async (tx) => { ... })`) are required for atomic booking, hold creation, and payment confirmation.
   - In MongoDB, transactions require a **replica set**, which MongoDB Atlas provides out of the box on all clusters.
2. **MongoDB Native ObjectId Identifiers:**
   - Every primary key is a 24-character hex ObjectId defined as `@id @default(auto()) @map("_id") @db.ObjectId`.
   - All relational foreign references store the referenced document's ObjectId string with type annotation `@db.ObjectId`.
3. **Normalized Collections over Unbounded Document Arrays:**
   - **Anti-Pattern Avoided:** Embedding an array of 100 seats inside a `Trip` document or embedding all bookings inside a `User` document. Unbounded document growth leads to document size limits ($16\text{ MB}$ limit in MongoDB), heavy document rewriting, and severe write-lock contention.
   - **Our Pattern:** Distinct, normalized collections are maintained for high-velocity transactional entities (`seat_reservations`, `bookings`, `passengers`, `payments`, `tickets`).
4. **Application-Layer Referential Integrity:**
   - MongoDB does not enforce foreign key referential integrity or database-level cascading deletes (`ON DELETE CASCADE`).
   - All parent-child cascade deletions (e.g., deleting a draft booking cleans up its passengers and seat holds) and reference existence checks are enforced explicitly at the application service layer inside atomic transactions.
5. **Schema Synchronization via `prisma db push`:**
   - Because MongoDB is schemaless, schema migrations do not use SQL migration history files (`prisma migrate dev`).
   - Indexes and Prisma client types are synchronized using `prisma db push` without destructive alterations.
6. **Strict Validation at the System Boundary:**
   - Because MongoDB does not reject documents with arbitrary keys, all payloads are strictly validated using shared **Zod schemas** in `packages/shared` before reaching database operations.

---

## 2. Reservation Collection & Seat Reuse Evaluation

The `seat_reservations` collection is the most concurrency-critical entity in the system.

### 2.1 Evaluation of the Simple Unique `(tripId, seatNumber)` Constraint
In our approved MVP scope:
- Routes are **direct point-to-point journeys** (e.g., Dhaka Kamalapur to Chattogram with no intermediate boarding/alighting).
- A seat is reserved for the entire duration of the trip.
- Under this business rule, a composite unique index:
  ```prisma
  @@unique([tripId, seatNumber])
  ```
  is **mathematically sound, fully concurrency-safe, and guarantees zero double-booking** at the MongoDB storage engine level.
- When two concurrent requests attempt to hold Seat #42 for Trip $T$, MongoDB's unique index on `{ trip_id: 1, seat_number: 1 }` guarantees that exactly one document is inserted. The second insert fails with duplicate key error `E11000` (mapped by Prisma to `P2002`), which the API catches and translates to HTTP `409 Conflict`.

### 2.2 Concurrency-Safe Alternative for Intermediate Segment Reuse (Future Version)
The prompt correctly notes: *An ordinary composite unique index `(tripId, seatNumber)` does NOT enforce non-overlapping segment ranges if intermediate station stops exist.* In SQL, this is handled via `EXCLUDE USING gist ... &&`, which does not exist in MongoDB.

If multi-stop segment reuse is introduced in future iterations, MongoDB requires a **Discrete Leg Reservation Pattern**:

```
Trip: Dhaka (Stop 1) ──► Bhairab (Stop 2) ──► Sylhet (Stop 3)
      └──── Leg 1 ────┘      └──── Leg 2 ────┘
```

1. **Leg-Based Model:** The route is partitioned into atomic, consecutive physical track legs:
   - `Leg 1`: Station 1 to Station 2.
   - `Leg 2`: Station 2 to Station 3.
2. **Atomic Segment Reservation Documents:**
   - When a passenger books from Dhaka to Sylhet, they reserve **both Leg 1 and Leg 2**.
   - The unique index in MongoDB is placed on `@@unique([tripId, legId, seatNumber])`.
   - If Passenger A books Dhaka $\rightarrow$ Bhairab, they insert a document for `(tripId, Leg 1, Seat #42)`.
   - Passenger B can simultaneously book Bhairab $\rightarrow$ Sylhet by inserting `(tripId, Leg 2, Seat #42)`.
   - If Passenger C attempts to book Dhaka $\rightarrow$ Sylhet, their multi-leg insert will attempt to claim Leg 1 and Leg 2. The insert for Leg 1 immediately collides with Passenger A's document, triggering duplicate key error `E11000` and rolling back the transaction.

> **Decision:** For the current approved MVP, we enforce the point-to-point unique constraint `@@unique([tripId, seatNumber])`. The schema and database design remain 100% forward-compatible with the Discrete Leg Reservation pattern when intermediate stops are enabled.

---

## 3. The Expired Reservation Replacement Pattern

Because MongoDB enforces `@@unique([tripId, seatNumber])`, an expired hold document would permanently block that seat from being reserved by another passenger if left in the collection.

To resolve this deterministically without distributed lock managers:

```mermaid
sequenceDiagram
    autonumber
    actor Passenger as Passenger B (Wants Seat #14)
    participant Service as Booking Service
    participant Mongo as MongoDB Atlas (seat_reservations)

    Note over Passenger,Mongo: Seat #14 has an expired hold (expiresAt <= NOW())
    Passenger->>Service: POST /api/v1/reservations/hold (Seat #14)
    Service->>Mongo: Step 1: deleteMany({ tripId, seatNumber: 14, status: 'HELD', expiresAt: { $lte: NOW } })
    Mongo-->>Service: Stale document purged (count: 1)
    Service->>Mongo: Step 2: create({ tripId, seatNumber: 14, status: 'HELD', expiresAt: NOW + 10m })
    Mongo-->>Service: Document inserted successfully
    Service-->>Passenger: 201 Created (10-minute hold active)
```

- **Invariant 1:** If the seat is `CONFIRMED`, `deleteMany` targets `status: 'HELD'` only and deletes nothing. Step 2 hits the unique index and throws `P2002` $\rightarrow$ `409 Conflict`.
- **Invariant 2:** If another user placed an active hold 10 seconds ago (`expiresAt > NOW`), `deleteMany` deletes nothing. Step 2 throws `P2002` $\rightarrow$ `409 Conflict`.
- **Invariant 3:** If two users race for an expired seat, Step 1 clears the stale document, but MongoDB's unique index permits exactly one insert in Step 2; the competing user immediately receives `409 Conflict`.

---

## 4. Complete Prisma MongoDB Model Specification

The following data model defines all 16 required domain collections with native ObjectId references, compound indexes, and explicit field types:

```prisma
datasource db {
  provider = "mongodb"
  url      = env("MONGODB_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ============================================================================
// 1. Users & Authentication (Better Auth Compatible)
// ============================================================================

model User {
  id            String    @id @default(auto()) @map("_id") @db.ObjectId
  email         String    @unique
  name          String
  emailVerified Boolean   @default(false) @map("email_verified")
  image         String?
  phone         String?
  role          String    @default("passenger") // passenger | operator | admin
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  sessions      Session[]
  accounts      Account[]
  bookings      Booking[]
  notifications Notification[]

  @@map("users")
}

model Session {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  userId    String   @map("user_id") @db.ObjectId
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  token     String   @unique
  expiresAt DateTime @map("expires_at")
  ipAddress String?  @map("ip_address")
  userAgent String?  @map("user_agent")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("sessions")
}

model Account {
  id                    String    @id @default(auto()) @map("_id") @db.ObjectId
  userId                String    @map("user_id") @db.ObjectId
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  accountId             String    @map("account_id")
  providerId            String    @map("provider_id")
  accessToken           String?   @map("access_token")
  refreshToken          String?   @map("refresh_token")
  idToken               String?   @map("id_token")
  accessTokenExpiresAt  DateTime? @map("access_token_expires_at")
  refreshTokenExpiresAt DateTime? @map("refresh_token_expires_at")
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now()) @map("created_at")
  updatedAt             DateTime  @updatedAt @map("updated_at")

  @@map("accounts")
}

model Verification {
  id         String    @id @default(auto()) @map("_id") @db.ObjectId
  identifier String
  value      String
  expiresAt  DateTime  @map("expires_at")
  createdAt  DateTime? @default(now()) @map("created_at")
  updatedAt  DateTime? @updatedAt @map("updated_at")

  @@map("verifications")
}

// ============================================================================
// 2. Stations, Trains, Coaches & Seats
// ============================================================================

model Station {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  code      String   @unique // e.g. "DA", "CTG"
  name      String   // e.g. "Dhaka Kamalapur"
  city      String
  division  String
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  originRoutes      Route[]        @relation("RouteOrigin")
  destinationRoutes Route[]        @relation("RouteDestination")
  routeStops        RouteStop[]

  @@map("stations")
}

model Train {
  id           String   @id @default(auto()) @map("_id") @db.ObjectId
  trainNumber  String   @unique @map("train_number") // e.g. "701"
  trainName    String   @map("train_name")           // e.g. "Suborno Express"
  totalCoaches Int      @default(1) @map("total_coaches")
  totalSeats   Int      @default(100) @map("total_seats")
  isActive     Boolean  @default(true) @map("is_active")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  coaches      Coach[]
  trips        Trip[]

  @@map("trains")
}

model Coach {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  trainId     String   @map("train_id") @db.ObjectId
  train       Train    @relation(fields: [trainId], references: [id])
  coachNumber String   @map("coach_number") // e.g. "C1"
  coachType   String   @default("STANDARD") @map("coach_type")
  totalSeats  Int      @default(100) @map("total_seats")

  seats       Seat[]

  @@unique([trainId, coachNumber])
  @@map("coaches")
}

model Seat {
  id         String   @id @default(auto()) @map("_id") @db.ObjectId
  coachId    String   @map("coach_id") @db.ObjectId
  coach      Coach    @relation(fields: [coachId], references: [id])
  seatNumber Int      @map("seat_number") // 1..100
  seatLabel  String   @map("seat_label")  // "1", "2"
  seatType   String   @default("WINDOW") @map("seat_type") // WINDOW | AISLE | MIDDLE

  reservations SeatReservation[]

  @@unique([coachId, seatNumber])
  @@map("seats")
}

// ============================================================================
// 3. Routes, Route Stops & Fares
// ============================================================================

model Route {
  id                   String      @id @default(auto()) @map("_id") @db.ObjectId
  name                 String      // e.g. "Dhaka - Chattogram Direct"
  originStationId      String      @map("origin_station_id") @db.ObjectId
  destinationStationId String      @map("destination_station_id") @db.ObjectId
  originStation        Station     @relation("RouteOrigin", fields: [originStationId], references: [id])
  destinationStation   Station     @relation("RouteDestination", fields: [destinationStationId], references: [id])
  totalDistanceKm      Float       @map("total_distance_km")
  createdAt            DateTime    @default(now()) @map("created_at")
  updatedAt            DateTime    @updatedAt @map("updated_at")

  routeStops           RouteStop[]
  trips                Trip[]
  fares                Fare[]

  @@map("routes")
}

model RouteStop {
  id                   String   @id @default(auto()) @map("_id") @db.ObjectId
  routeId              String   @map("route_id") @db.ObjectId
  stationId            String   @map("station_id") @db.ObjectId
  route                Route    @relation(fields: [routeId], references: [id])
  station              Station  @relation(fields: [stationId], references: [id])
  stopSequence         Int      @map("stop_sequence") // 1, 2, 3...
  distanceFromOriginKm Float    @map("distance_from_origin_km")
  dwellTimeMinutes     Int      @default(5) @map("dwell_time_minutes")

  @@unique([routeId, stationId])
  @@unique([routeId, stopSequence])
  @@map("route_stops")
}

model Fare {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  routeId        String   @map("route_id") @db.ObjectId
  route          Route    @relation(fields: [routeId], references: [id])
  coachType      String   @default("STANDARD") @map("coach_type")
  baseFareAmount Float    @map("base_fare_amount")
  currency       String   @default("BDT")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  @@unique([routeId, coachType])
  @@map("fares")
}

// ============================================================================
// 4. Trips (Schedules)
// ============================================================================

model Trip {
  id            String    @id @default(auto()) @map("_id") @db.ObjectId
  trainId       String    @map("train_id") @db.ObjectId
  routeId       String    @map("route_id") @db.ObjectId
  train         Train     @relation(fields: [trainId], references: [id])
  route         Route     @relation(fields: [routeId], references: [id])
  departureTime DateTime  @map("departure_time")
  arrivalTime   DateTime  @map("arrival_time")
  baseFare      Float     @map("base_fare")
  status        String    @default("SCHEDULED") // SCHEDULED | BOARDING | DELAYED | DEPARTED | ARRIVED | CANCELLED
  delayMinutes  Int       @default(0) @map("delay_minutes")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  bookings      Booking[]
  reservations  SeatReservation[]
  tickets       Ticket[]

  @@index([routeId, departureTime])
  @@map("trips")
}

// ============================================================================
// 5. Bookings, Passengers & Seat Reservations
// ============================================================================

model Booking {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  bookingRef  String    @unique @map("booking_ref") // PNR e.g. "BK-8F12D4"
  userId      String    @map("user_id") @db.ObjectId
  tripId      String    @map("trip_id") @db.ObjectId
  user        User      @relation(fields: [userId], references: [id])
  trip        Trip      @relation(fields: [tripId], references: [id])
  totalAmount Float     @map("total_amount")
  status      String    @default("PENDING") // PENDING | CONFIRMED | CANCELLED | EXPIRED
  expiresAt   DateTime? @map("expires_at")  // 10-minute hold threshold
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  passengers   BookingPassenger[]
  reservations SeatReservation[]
  payment      Payment?
  tickets      Ticket[]

  @@index([userId, createdAt])
  @@index([tripId, status])
  @@map("bookings")
}

model BookingPassenger {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  bookingId   String   @map("booking_id") @db.ObjectId
  booking     Booking  @relation(fields: [bookingId], references: [id])
  fullName    String   @map("full_name")
  age         Int
  gender      String?  // MALE | FEMALE | OTHER
  createdAt   DateTime @default(now()) @map("created_at")

  reservations SeatReservation[]
  tickets      Ticket[]

  @@map("booking_passengers")
}

model SeatReservation {
  id          String            @id @default(auto()) @map("_id") @db.ObjectId
  tripId      String            @map("trip_id") @db.ObjectId
  seatId      String            @map("seat_id") @db.ObjectId
  bookingId   String            @map("booking_id") @db.ObjectId
  passengerId String?           @map("passenger_id") @db.ObjectId
  trip        Trip              @relation(fields: [tripId], references: [id])
  seat        Seat              @relation(fields: [seatId], references: [id])
  booking     Booking           @relation(fields: [bookingId], references: [id])
  passenger   BookingPassenger? @relation(fields: [passengerId], references: [id])
  seatNumber  Int               @map("seat_number") // 1..100
  status      String            @default("HELD")     // HELD | CONFIRMED
  expiresAt   DateTime          @map("expires_at")
  createdAt   DateTime          @default(now()) @map("created_at")

  ticket      Ticket?

  // Guaranteed Double-Booking Prevention Index
  @@unique([tripId, seatNumber])
  @@index([bookingId])
  @@index([expiresAt]) // Auxiliary index for cleanup and TTL queries
  @@map("seat_reservations")
}

// ============================================================================
// 6. Payments & Tickets
// ============================================================================

model Payment {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  bookingId      String   @unique @map("booking_id") @db.ObjectId
  booking        Booking  @relation(fields: [bookingId], references: [id])
  amount         Float
  provider       String   // SIMULATED
  status         String   @default("PENDING") // PENDING | COMPLETED | FAILED
  transactionRef String   @unique @map("transaction_ref")
  idempotencyKey String   @unique @map("idempotency_key")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  @@map("payments")
}

model Ticket {
  id                String           @id @default(auto()) @map("_id") @db.ObjectId
  ticketNumber      String           @unique @map("ticket_number") // e.g. "TKT-2026-001928"
  bookingId         String           @map("booking_id") @db.ObjectId
  passengerId       String           @map("passenger_id") @db.ObjectId
  seatReservationId String           @unique @map("seat_reservation_id") @db.ObjectId
  tripId            String           @map("trip_id") @db.ObjectId
  booking           Booking          @relation(fields: [bookingId], references: [id])
  passenger         BookingPassenger @relation(fields: [passengerId], references: [id])
  seatReservation   SeatReservation  @relation(fields: [seatReservationId], references: [id])
  trip              Trip             @relation(fields: [tripId], references: [id])
  qrCodeHash        String?          @map("qr_code_hash")
  issuedAt          DateTime         @default(now()) @map("issued_at")

  @@map("tickets")
}

// ============================================================================
// 7. Notifications & Audit Logs
// ============================================================================

model Notification {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  userId    String   @map("user_id") @db.ObjectId
  user      User     @relation(fields: [userId], references: [id])
  type      String   // BOOKING_CONFIRMED | DELAY_ALERT | REFUND_NOTICE
  title     String
  message   String
  isRead    Boolean  @default(false) @map("is_read")
  createdAt DateTime @default(now()) @map("created_at")

  @@index([userId, isRead])
  @@map("notifications")
}

model AuditLog {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  entityType  String   @map("entity_type") // BOOKING | PAYMENT | SCHEDULE
  entityId    String   @map("entity_id")
  action      String   // STATUS_CHANGE | CREATION | REFUND_INITIATED
  performedBy String?  @map("performed_by")
  oldValues   String?  @map("old_values") // JSON stringified snapshot
  newValues   String?  @map("new_values") // JSON stringified snapshot
  createdAt   DateTime @default(now()) @map("created_at")

  @@index([entityType, entityId, createdAt])
  @@map("audit_logs")
}
```

---

*This document establishes the official MongoDB Atlas database design and modeling rules. The Prisma schema will be provisioned to `apps/api/prisma/schema.prisma` upon approval.*
