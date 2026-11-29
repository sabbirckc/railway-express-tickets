# ADR-007: Adoption of MongoDB with Prisma ORM and Concurrency Strategy

## Status
**Approved** (2026-11-29 — User Directed)

## Context
The user has prior operational and engineering experience with MongoDB and directed the team to adopt **MongoDB** as the database tier for the Railway Ticket Booking System, while retaining Prisma ORM, Better Auth, Express.js, Next.js, and shadcn/ui.

Key architectural considerations for MongoDB in this domain:
1. Railway ticket booking requires strict zero double-booking guarantees.
2. Relational-style references exist between stations, trains, trips, bookings, passengers, and seats.
3. Concurrency control must handle simultaneous requests for the same seat on the same trip.

## Decision
We adopt **MongoDB** managed via **Prisma ORM** (`provider = "mongodb"`) with the following engineering design:

1. **Normalized Collections over Unbounded Embeddings:**
   - Instead of embedding an array of seats inside a massive `Trip` document (which suffers from write-lock contention and array mutation race conditions), seat inventory reservations reside in a dedicated collection: `seat_reservations`.
2. **Database-Level Unique Index for Concurrency:**
   - Enforce a composite unique index in Prisma:
     ```prisma
     model SeatReservation {
       id         String   @id @default(auto()) @map("_id") @db.ObjectId
       tripId     String   @map("trip_id") @db.ObjectId
       seatNumber Int      @map("seat_number")
       status     String   // HELD, CONFIRMED
       expiresAt  DateTime @map("expires_at")
       ...

       @@unique([tripId, seatNumber])
       @@map("seat_reservations")
     }
     ```
   - When two concurrent requests attempt to reserve the same `(tripId, seatNumber)`, MongoDB rejects the second insert with duplicate key error `E11000` (Prisma error `P2002`). The service catches this error and returns HTTP `409 Conflict`.
3. **Primary Key Standard:**
   - All models use MongoDB `ObjectId` types:
     ```prisma
     id String @id @default(auto()) @map("_id") @db.ObjectId
     ```
4. **Schema & Index Synchronization:**
   - Synchronize indexes and schema via `prisma db push`.

## Consequences

### Positive
- Leverages existing team and user familiarity with MongoDB and NoSQL operations.
- Fast read throughput on documents and flexible schema adjustments.
- High developer velocity when paired with Prisma's type-safe client.
- Database-level unique index ensures zero double-booking without requiring external distributed locks.

### Negative / Trade-offs
- MongoDB transactions require a replica set (e.g. MongoDB Atlas or local `--replSet`).
- Schemaless flexibility requires strict runtime validation via Zod schemas to prevent corrupted or missing fields.
- Multi-collection relational queries rely on Prisma relation queries rather than native SQL joins.
