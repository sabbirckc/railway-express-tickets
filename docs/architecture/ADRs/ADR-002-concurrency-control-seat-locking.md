# ADR-002: Concurrency Control and Seat Hold Locking Strategy

## Status
**Approved** (2026-11-29 — Reconciled for MongoDB + Prisma)

## Context
Railway ticket reservation systems experience extreme spikes of traffic contention. During high-demand schedule releases, dozens of passengers may simultaneously attempt to reserve the exact same seat on the same train.

In a distributed or concurrent web server environment, application-level in-memory locks (e.g., Node.js mutexes) fail because multiple stateless server instances do not share memory. If two requests read a seat as "available" simultaneously and proceed to reserve it, double-booking occurs, leading to passenger disputes and regulatory non-compliance.

With the architectural transition to **MongoDB with Prisma ORM**, we need a locking and concurrency strategy that guarantees zero double-booking at the database engine level.

## Decision
We enforce concurrency control directly at the MongoDB persistence tier using a **composite unique index** coupled with **atomic Prisma operations**:

1. A composite unique index on the `seat_reservations` collection in Prisma:
   ```prisma
   @@unique([tripId, seatNumber])
   ```
2. Wrapping seat reservation creation inside an atomic operation or `prisma.$transaction`.
3. If two concurrent requests attempt to reserve the same seat:
   - Exactly one write operation succeeds and commits the reservation (`201 Created`).
   - The second write triggers a MongoDB duplicate key error `E11000` (mapped to Prisma error `P2002`).
   - The service catches `P2002` and returns a clean `409 Conflict` HTTP response (`SEAT_ALREADY_HELD`).

## Consequences

### Positive
- **Guaranteed Consistency:** Double-booking is physically impossible at the database engine level, regardless of how many Express server instances are running concurrently.
- **Sub-Second Performance:** Relies on native MongoDB B-tree unique index checks without requiring external distributed lock managers (like Redis Redlock).
- **Simplicity:** No external lock state to synchronize, recover, or clear after server crashes.

### Negative / Trade-offs
- MongoDB unique constraint absorbs collision errors (which is the intended design for transactional consistency).
- When a conflict occurs, the competing user must re-fetch the seat map and pick an alternative seat.
- Expired reservations must be purged before a new hold can be placed on the same `(tripId, seatNumber)` (see ADR-008).
