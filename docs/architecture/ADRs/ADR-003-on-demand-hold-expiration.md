# ADR-003: On-Demand Seat Hold Expiration vs. Background Daemon Workers

## Status
**Approved** (2026-11-29 — Reconciled for MongoDB + Prisma)

## Context
When a passenger selects seats, the system grants a 10-minute hold window for payment completion. If payment is not submitted within 10 minutes, the hold must expire and the seats must become available to other passengers.

Two primary architectural approaches exist:
1. **Background Daemon Worker:** An asynchronous cron or queue worker (e.g., BullMQ with Redis or node-cron) polling the database every $N$ seconds to delete or transition expired booking records.
2. **On-Demand Expiration Evaluation:** Evaluating the expiration predicate dynamically in database queries during seat searches, seat map rendering, and payment confirmation.

## Decision
We adopt **On-Demand Expiration Evaluation** for the MVP:
- An active hold is defined in Prisma/MongoDB queries as:
  ```typescript
  {
    status: 'HELD',
    expiresAt: { gt: new Date() }
  }
  ```
- Any reservation record where `status = 'HELD'` and `expiresAt <= new Date()` is mathematically treated as expired by all reading and writing queries.
- During payment processing, the service re-verifies `expiresAt > new Date()` inside the transaction. If expired, payment fails with `SEAT_UNAVAILABLE_REFUND_PENDING` and displays: *"Ticket is not available anymore. Your money will be refunded in 48 hours."*
- When a new hold is requested for an expired seat, any stale hold for `(tripId, seatNumber)` where `expiresAt <= new Date()` is deleted prior to inserting the new hold (see ADR-008).

## Consequences

### Positive
- **Zero External Infrastructure Dependencies:** Eliminates the need to install, configure, and monitor Redis, message brokers, or separate background worker processes for the MVP.
- **Accurate to the Millisecond:** A hold expires the exact millisecond `NOW() > expiresAt`, without waiting for the next cron tick interval.
- **Resilient:** Does not break if a background worker process crashes or loses network connectivity.

### Negative / Trade-offs
- Expired hold documents remain in the collection until queried or replaced by subsequent reservations.
- Read queries for available seats must consistently filter out active holds using `{ expiresAt: { gt: now } }`.
