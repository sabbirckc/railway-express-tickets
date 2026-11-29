# MongoDB & Prisma Database Architecture Specification

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Database Engine:** MongoDB 7+ (MongoDB Atlas with Replica Set)  
**ORM:** Prisma ORM (`provider = "mongodb"`)  
**Architecture Role:** Senior Database & Systems Architect  
**Status:** Approved Technical Design  
**Date:** 2026-11-29 (Reconciled Baseline)  

---

## 1. High-Level Database Architecture

The persistence tier utilizes **MongoDB** managed through **Prisma ORM**. To meet the rigorous zero double-booking and financial integrity requirements of a railway booking system:
- All models use native MongoDB `@id @default(auto()) @map("_id") @db.ObjectId`.
- Concurrency and collision protection is guaranteed at the database engine level via composite unique indexes: `@@unique([tripId, seatNumber])`.
- Collections are normalized to prevent unbounded document growth and document-level write-lock bottlenecks.
- Transactions are executed via `prisma.$transaction` targeting a MongoDB replica set (MongoDB Atlas).

---

## 2. Complete Prisma MongoDB Schema Definition

```prisma
datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ============================================================================
// 1. Better Auth & Identity Models
// ============================================================================

model User {
  id            String    @id @default(auto()) @map("_id") @db.ObjectId
  email         String    @unique
  name          String
  emailVerified Boolean   @default(false)
  image         String?
  phone         String?
  role          String    @default("passenger") // passenger, operator, admin
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  sessions      Session[]
  accounts      Account[]
  bookings      Booking[]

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
// 2. Master Data: Stations, Trains & Rolling Stock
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
  routeStations     RouteStation[]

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
  train       Train    @relation(fields: [trainId], references: [id], onDelete: Cascade)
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
  coach      Coach    @relation(fields: [coachId], references: [id], onDelete: Cascade)
  seatNumber Int      @map("seat_number") // 1..100
  seatLabel  String   @map("seat_label")  // "1", "2"
  seatType   String   @default("WINDOW") @map("seat_type") // WINDOW, AISLE, MIDDLE

  reservations SeatReservation[]

  @@unique([coachId, seatNumber])
  @@map("seats")
}

// ============================================================================
// 3. Network Routes & Stations
// ============================================================================

model Route {
  id                   String         @id @default(auto()) @map("_id") @db.ObjectId
  name                 String         // e.g. "Dhaka - Chattogram Direct"
  originStationId      String         @map("origin_station_id") @db.ObjectId
  destinationStationId String         @map("destination_station_id") @db.ObjectId
  originStation        Station        @relation("RouteOrigin", fields: [originStationId], references: [id])
  destinationStation   Station        @relation("RouteDestination", fields: [destinationStationId], references: [id])
  totalDistanceKm      Float          @map("total_distance_km")
  createdAt            DateTime       @default(now()) @map("created_at")
  updatedAt            DateTime       @updatedAt @map("updated_at")

  routeStations        RouteStation[]
  trips                Trip[]

  @@map("routes")
}

model RouteStation {
  id                     String   @id @default(auto()) @map("_id") @db.ObjectId
  routeId                String   @map("route_id") @db.ObjectId
  stationId              String   @map("station_id") @db.ObjectId
  route                  Route    @relation(fields: [routeId], references: [id], onDelete: Cascade)
  station                Station  @relation(fields: [stationId], references: [id])
  stopSequence           Int      @map("stop_sequence")
  distanceFromOriginKm   Float    @map("distance_from_origin_km")
  dwellTimeMinutes       Int      @default(5) @map("dwell_time_minutes")

  @@unique([routeId, stationId])
  @@unique([routeId, stopSequence])
  @@map("route_stations")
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
  status        String    @default("SCHEDULED") // SCHEDULED, BOARDING, DELAYED, DEPARTED, ARRIVED, CANCELLED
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
// 5. Bookings, Passengers & Seat Reservations (Concurrency Engine)
// ============================================================================

model Booking {
  id          String    @id @default(auto()) @map("_id") @db.ObjectId
  bookingRef  String    @unique @map("booking_ref") // PNR e.g. "BK-8F12D4"
  userId      String    @map("user_id") @db.ObjectId
  tripId      String    @map("trip_id") @db.ObjectId
  user        User      @relation(fields: [userId], references: [id])
  trip        Trip      @relation(fields: [tripId], references: [id])
  totalAmount Float     @map("total_amount")
  status      String    @default("PENDING") // PENDING, CONFIRMED, CANCELLED, EXPIRED
  expiresAt   DateTime? @map("expires_at")  // 10-minute hold threshold
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  passengers   Passenger[]
  reservations SeatReservation[]
  payment      Payment?
  tickets      Ticket[]
  refunds      Refund[]

  @@index([userId])
  @@index([tripId])
  @@map("bookings")
}

model Passenger {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  bookingId   String   @map("booking_id") @db.ObjectId
  booking     Booking  @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  fullName    String   @map("full_name")
  age         Int
  gender      String?  // MALE, FEMALE, OTHER
  createdAt   DateTime @default(now()) @map("created_at")

  reservations SeatReservation[]
  tickets      Ticket[]

  @@map("passengers")
}

model SeatReservation {
  id          String     @id @default(auto()) @map("_id") @db.ObjectId
  tripId      String     @map("trip_id") @db.ObjectId
  seatId      String     @map("seat_id") @db.ObjectId
  bookingId   String     @map("booking_id") @db.ObjectId
  passengerId String?    @map("passenger_id") @db.ObjectId
  trip        Trip       @relation(fields: [tripId], references: [id])
  seat        Seat       @relation(fields: [seatId], references: [id])
  booking     Booking    @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  passenger   Passenger? @relation(fields: [passengerId], references: [id])
  seatNumber  Int        @map("seat_number") // 1..100
  status      String     @default("HELD")     // HELD, CONFIRMED
  expiresAt   DateTime   @map("expires_at")
  createdAt   DateTime   @default(now()) @map("created_at")

  ticket      Ticket?

  // Guaranteed Double-Booking Prevention Index
  @@unique([tripId, seatNumber])
  @@index([bookingId])
  @@map("seat_reservations")
}

// ============================================================================
// 6. Payments, Tickets & Refunds
// ============================================================================

model Payment {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  bookingId      String   @unique @map("booking_id") @db.ObjectId
  booking        Booking  @relation(fields: [bookingId], references: [id])
  amount         Float
  provider       String   // SIMULATED
  status         String   @default("PENDING") // PENDING, COMPLETED, FAILED
  transactionRef String   @unique @map("transaction_ref")
  idempotencyKey String   @unique @map("idempotency_key")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  @@map("payments")
}

model Ticket {
  id                String          @id @default(auto()) @map("_id") @db.ObjectId
  ticketNumber      String          @unique @map("ticket_number") // TKT-2026-001928
  bookingId         String          @map("booking_id") @db.ObjectId
  passengerId       String          @map("passenger_id") @db.ObjectId
  seatReservationId String          @unique @map("seat_reservation_id") @db.ObjectId
  tripId            String          @map("trip_id") @db.ObjectId
  booking           Booking         @relation(fields: [bookingId], references: [id])
  passenger         Passenger       @relation(fields: [passengerId], references: [id])
  seatReservation   SeatReservation @relation(fields: [seatReservationId], references: [id])
  trip              Trip            @relation(fields: [tripId], references: [id])
  qrCodeHash        String?         @map("qr_code_hash")
  issuedAt          DateTime        @default(now()) @map("issued_at")

  @@map("tickets")
}

model Refund {
  id             String    @id @default(auto()) @map("_id") @db.ObjectId
  bookingId      String    @map("booking_id") @db.ObjectId
  booking        Booking   @relation(fields: [bookingId], references: [id])
  amount         Float
  status         String    @default("PENDING") // PENDING, PROCESSED, FAILED
  reason         String    // e.g. "SEAT_UNAVAILABLE_AFTER_PAYMENT"
  transactionRef String?   @map("transaction_ref")
  createdAt      DateTime  @default(now()) @map("created_at")
  processedAt    DateTime? @map("processed_at")

  @@map("refunds")
}

model AuditLog {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  entityType  String   @map("entity_type")
  entityId    String   @map("entity_id")
  action      String
  performedBy String?  @map("performed_by")
  oldValues   String?  @map("old_values") // JSON stringified snapshot
  newValues   String?  @map("new_values") // JSON stringified snapshot
  createdAt   DateTime @default(now()) @map("created_at")

  @@index([entityType, entityId])
  @@map("audit_logs")
}
```

---

## 3. Concurrency & Concurrency Collision Recovery

### 3.1 Composite Unique Index (`@@unique([tripId, seatNumber])`)
- Under high concurrency, MongoDB checks the unique B-tree index on `{ trip_id: 1, seat_number: 1 }`.
- If two requests attempt to reserve the same seat, MongoDB rejects the duplicate write with `E11000` (`P2002`).
- The backend catches this error and returns HTTP `409 Conflict` (`SEAT_ALREADY_HELD`).

### 3.2 Expired Reservation Replacement Pattern
To prevent expired hold documents from permanently blocking a seat due to the unique index:
1. When a new hold is initiated for Seat $S$ on Trip $T$, the service conditionally deletes any stale hold:
   ```typescript
   await prisma.seatReservation.deleteMany({
     where: {
       tripId: tripId,
       seatNumber: seatNumber,
       status: 'HELD',
       expiresAt: { lte: new Date() }
     }
   });
   ```
2. The service immediately attempts `prisma.seatReservation.create(...)`.
3. If the seat is already `CONFIRMED`, or held by another active user (`expiresAt > now`), zero rows are deleted and the insert fails with `P2002` $\rightarrow$ `409 Conflict`.
4. If the hold was genuinely expired, the delete removes the stale record and the new hold is created successfully with `201 Created`.

---

## 4. Prisma MongoDB Transactions & Replica Set Requirements

- Multi-model writes (creating `Booking`, inserting `SeatReservation` records, logging audit trails) execute inside `prisma.$transaction(async (tx) => { ... })`.
- **Replica Set Requirement:** MongoDB requires a replica set for transactions. This is provided natively and automatically by **MongoDB Atlas** clusters.

---

*This document establishes the authoritative Prisma MongoDB schema and concurrency architecture for the Railway Ticket Booking System.*
