# ADR-006: Simulated Payment Provider Strategy for Deterministic Verification

## Status
**Approved** (2026-11-29)

## Context
Payment processing is a critical phase of the ticket booking lifecycle. Integrating external live gateways (such as Stripe, SSLCommerz, or bKash merchant sandboxes) requires external merchant accounts, live API credentials, webhook endpoints accessible over public tunnels (e.g. ngrok), and suffers from external network latency or gateway downtimes during automated testing.

For the MVP, our goal is to thoroughly verify the transactional state transitions (`PENDING` $\rightarrow$ `CONFIRMED`), payment timeout rejections, and ticket generation without external credential friction.

## Decision
We implement a **Simulated / Mock Payment Provider**:
1. The payment module exposes an explicit interface (`PaymentProvider`) with a simulated implementation:
   ```typescript
   export interface PaymentResult {
     success: boolean;
     transactionId?: string;
     failureReason?: string;
   }
   ```
2. The checkout UI provides standard test credit card numbers or explicit "Simulate Success" / "Simulate Failure" controls.
3. The backend processes the payment deterministically, recording audit logs and transaction references.
4. The provider interface is designed for pluggability: an adapter pattern allows swapping in a live gateway (Stripe or bKash) in future versions without altering booking service business logic.

## Consequences

### Positive
- **Deterministic Automated Testing:** Vitest and Playwright test suites can run repeatedly in offline CI environments without external network dependencies or sandbox credentials.
- **Zero Credential Friction:** Developers and evaluators can clone, migrate, and test the entire payment flow instantly.
- **Clean Architecture:** Domain booking logic depends on the abstract `PaymentProvider` interface, adhering to the Dependency Inversion Principle.

### Negative / Trade-offs
- Does not test real-world bank network timeouts or third-party 3D Secure redirect flows.
- Production deployment will require implementing a real gateway adapter in a subsequent release.
