# ADR-003: On-Demand Seat Hold Expiration vs. Background Daemon Workers

## Status
**Approved** (2026-11-29)

## Context
When a passenger selects seats, the system grants a 10-minute hold window for payment completion. If payment is not submitted within 10 minutes, the hold must expire and the seats must become available to other passengers.

Two primary architectural approaches exist:
1. **Background Daemon Worker:** An asynchronous cron or queue worker (e.g., BullMQ with Redis or node-cron) polling the database every $N$ seconds to delete or transition expired booking records.
2. **On-Demand Expiration Evaluation:** Evaluating the expiration predicate dynamically in SQL queries during seat searches, seat map rendering, and payment confirmation.

## Decision
We adopt **On-Demand Expiration Evaluation** for the MVP:
- An active hold is defined in database queries as:
  ```sql
  WHERE status = 'PENDING' AND expires_at > NOW()
  ```
- Any booking record where `status = 'PENDING'` and `expires_at <= NOW()` is mathematically treated as expired by all reading and writing queries.
- During payment processing, the service re-verifies `expires_at > NOW()` inside the transaction. If expired, payment fails with `BOOKING_HOLD_EXPIRED`.
- When a new hold is requested for an expired seat, the old expired record is overwritten or purged within the transaction.

## Consequences

### Positive
- **Zero External Infrastructure Dependencies:** Eliminates the need to install, configure, and monitor Redis, message brokers, or separate background worker processes for the MVP.
- **Accurate to the Millisecond:** A hold expires the exact millisecond `NOW() > expires_at`, without waiting for the next cron tick interval.
- **Resilient:** Does not break if a background worker process crashes or loses network connectivity.

### Negative / Trade-offs
- Expired rows remain in the database until queried or purged by a future maintenance script.
- Queries must consistently include the `expires_at > NOW()` predicate in their `WHERE` clauses.
