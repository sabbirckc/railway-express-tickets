# ADR-008: Expired Seat Reservation Replacement Mechanism in MongoDB

## Status
**Approved** (2026-11-29)

## Context
In our architecture, the `seat_reservations` collection enforces a composite unique index:
```prisma
@@unique([tripId, seatNumber])
```
This index physically prevents two passengers from holding or booking the same seat simultaneously.

However, when a seat hold **expires** (after 10 minutes without payment), the old reservation document still exists in the collection with `{ tripId, seatNumber, status: 'HELD', expiresAt: <PastTime> }`.

If Passenger B now attempts to select this expired seat, inserting a new document for the same `(tripId, seatNumber)` would trigger a MongoDB duplicate key error (`E11000` / Prisma `P2002`), falsely blocking Passenger B from booking an available seat.

We need a deterministic mechanism to allow legitimate replacement of expired holds while strictly preventing race-condition double-booking of active holds or confirmed tickets.

## Decision
We implement an **Atomic Clean-and-Insert Pattern** within `prisma.$transaction`:

When Passenger B requests a hold on Seat $S$ for Trip $T$:

1. **Step 1: Purge Stale Holds (Atomic Cleanup):**
   Execute a conditional delete targeting only expired holds for that specific seat:
   ```typescript
   await prisma.seatReservation.deleteMany({
     where: {
       tripId: tripId,
       seatNumber: seatNumber,
       status: 'HELD',
       expiresAt: { lte: new Date() } // Only delete if genuinely expired
     }
   });
   ```
   *Note: If the seat is `CONFIRMED`, or if the hold is still active (`expiresAt > now`), zero rows are deleted.*

2. **Step 2: Attempt Insert of New Hold:**
   Attempt to insert the new reservation:
   ```typescript
   await prisma.seatReservation.create({
     data: {
       tripId: tripId,
       seatNumber: seatNumber,
       bookingId: newBookingId,
       passengerId: passengerId,
       status: 'HELD',
       expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
     }
   });
   ```

3. **Step 3: Concurrency Collision Handling:**
   - If Seat $S$ was already confirmed, Step 1 deleted nothing $\rightarrow$ Step 2 throws unique index violation `P2002` $\rightarrow$ System catches and returns HTTP `409 Conflict`.
   - If another user (Passenger C) held Seat $S$ 1 millisecond ago, Step 1 deleted nothing $\rightarrow$ Step 2 throws `P2002` $\rightarrow$ System catches and returns HTTP `409 Conflict`.
   - If Seat $S$ had an expired hold, Step 1 purged the stale document $\rightarrow$ Step 2 succeeds with `201 Created`.

## Consequences

### Positive
- **100% Consistent with Unique Index:** Keeps the clean `@@unique([tripId, seatNumber])` constraint intact.
- **Zero Orphaned Holds Blocking Re-booking:** Expired seats become immediately bookable by other passengers the instant they expire.
- **Race-Condition Proof:** If two passengers compete for an expired seat, Step 1 purges the old record, but MongoDB's unique index guarantees that only ONE of the competing inserts in Step 2 can succeed; the other receives `409 Conflict`.
- **Confirmed Tickets Untouchable:** Step 1 explicitly filters for `status: 'HELD'`. Confirmed tickets can never be deleted or replaced.

### Negative / Trade-offs
- Requires a two-step database operation (delete expired + insert) wrapped in a transaction during seat hold creation.
