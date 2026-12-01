# Threat Model & Risk Assessment (STRIDE)

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Methodology:** Microsoft STRIDE Threat Modeling Framework  
**Author:** Senior Application Security Engineer  
**Status:** Approved Security Baseline  
**Date:** 2026-11-30  

---

## 1. Executive Summary & Threat Profile

The Railway Express Ticket Booking System manages high-concurrency public traffic, user identities, seat inventory, and simulated financial transactions. The threat model identifies potential attack vectors across all tiers and establishes concrete architectural counter-measures.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        STRIDE THREAT TAXONOMY                          │
├───────────────────────────────┬────────────────────────────────────────┤
│ Threat Category               │ Primary Domain Risk Target             │
├───────────────────────────────┼────────────────────────────────────────┤
│ Spoofing Identity             │ Account impersonation, stolen cookies  │
│ Tampering with Data           │ Fare tampering, booking manipulation   │
│ Repudiation                   │ Unlogged seat releases & payments      │
│ Information Disclosure        │ Passenger PII leaks, error stack traces│
│ Denial of Service (DoS)       │ Seat hoarding, rate flood, JSON bomb   │
│ Elevation of Privilege        │ Passenger to Admin role elevation, IDOR│
└───────────────────────────────┴────────────────────────────────────────┘
```

---

## 2. STRIDE Threat Analysis Matrix

### 2.1 Spoofing (Identity & Session Hijacking)

| Threat ID | Threat & Attack Vector | Impact | Likelihood | Architectural Counter-Measure | Verification / Test |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **S-01** | **Session Cookie Interception via XSS:** Attacker steals session tokens from client script execution. | High | Medium | Better Auth cookies set with `HttpOnly: true` (inaccessible to JavaScript document.cookie) and `Secure: true`. | Automated header test verifying `HttpOnly` and `Secure` attributes. |
| **S-02** | **Credential Stuffing / Brute Force:** Automated bot sprays common passwords against `/api/v1/auth/login`. | High | High | Rate limiting: Maximum 5 failed attempts per 15 minutes per IP. Passwords hashed with Argon2id. | Automated rate limiter integration test checking 429 response after 5 attempts. |
| **S-03** | **Session Replay After Logout:** User logs out on public computer, but attacker uses cached token. | Medium | Low | Server-side session record in MongoDB is deleted upon logout (`deleteUnique({ token })`). Subsequent requests fail auth. | Integration test verifying 401 response using token post-logout. |

---

### 2.2 Tampering (Data Integrity & Payload Injection)

| Threat ID | Threat & Attack Vector | Impact | Likelihood | Architectural Counter-Measure | Verification / Test |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **T-01** | **Client-Side Fare Tampering:** Attacker modifies request body to send `{ "totalAmount": 1.00 }`. | Critical | High | Backend **completely ignores client-supplied fares**. The booking service recalculates total fare server-side: $\text{seatCount} \times \text{trip.baseFare}$. | Unit test submitting modified price; verifies server calculates authoritative fare. |
| **T-02** | **NoSQL / BSON Injection:** Attacker injects query operators like `{ "email": { "$ne": null } }`. | Critical | Medium | Shared Zod schemas strictly parse primitives (`z.string().email()`). Object injections are rejected with HTTP 400 before DB execution. | Pen-test test cases injecting MongoDB query operators into inputs. |
| **T-03** | **Booking Parameter Tampering:** Attacker changes `tripId` or seat numbers during checkout. | High | Low | The checkout endpoint takes only `bookingId`; trip details and seat numbers are fetched from the verified database record. | Integration test verifying checkout reads immutable booking state. |

---

### 2.3 Repudiation (Non-Repudiation & Auditability)

| Threat ID | Threat & Attack Vector | Impact | Likelihood | Architectural Counter-Measure | Verification / Test |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **R-01** | **Disputed Ticket Purchase:** Passenger claims they were charged without receiving tickets. | High | Low | Immutable `payments` table with unique `transactionRef` and `idempotencyKey` linked directly to `Booking` and `Ticket` records. | Audit trail verification test linking payment ID to ticket numbers. |
| **R-02** | **Unauthorized Operational Delays:** Disputed train delay status change by rogue staff. | Medium | Low | All trip status changes (`ON_TIME` $\rightarrow$ `DELAYED`) write immutable entries into `audit_logs` capturing `performedBy` and `oldValues`/`newValues`. | Audit log verification test upon calling operator delay endpoint. |

---

### 2.4 Information Disclosure (Data Leakage & Privacy)

| Threat ID | Threat & Attack Vector | Impact | Likelihood | Architectural Counter-Measure | Verification / Test |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **I-01** | **Database Error Stack Leakage:** Query crash leaks MongoDB connection details or collection structure. | High | Medium | Centralized Express error handler catches all exceptions and strips internal error messages in production, returning sanitized `ApiErrorResponse`. | Unit test forcing database error; verifies client receives generic 500 without stack. |
| **I-02** | **Passenger Manifest PII Leakage:** Public visitor calls manifest endpoint to harvest passenger names and phone numbers. | High | High | `/api/v1/operator/trips/:id/manifest` is strictly protected by RBAC; requires verified `operator` or `admin` session. | Unauthenticated and passenger requests receive 401/403. |
| **I-03** | **Sequential Ticket Number Enumeration:** Attacker enumerates ticket IDs (`/tickets/1`, `/tickets/2`) to scrape passenger travel data. | High | Medium | Ticket numbers use random cryptographic components (e.g. `TKT-2026-001928` with random hashes) and require ownership authorization. | Integration test verifying non-owner cannot read another passenger's ticket. |

---

### 2.5 Denial of Service (Availability Attacks)

| Threat ID | Threat & Attack Vector | Impact | Likelihood | Architectural Counter-Measure | Verification / Test |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **D-01** | **Inventory Hoarding (Seat Holding Attack):** Malicious bot holds all 100 seats across trains without paying, blocking legitimate travelers. | Critical | High | 1. Rate limiting on `/reservations/hold` (10 req/min per IP/user).<br>2. Strict 10-minute hold expiration window automatically freeing unpaid holds.<br>3. Captcha / Cloudflare Turnstile integration readiness. | Load test asserting rate limit blocks automated hold flooding. |
| **D-02** | **Double-Click Payment Flooding:** User double-clicks "Pay Now", spawning concurrent payment requests. | Medium | High | `Idempotency-Key` header with database-level uniqueness. The second concurrent payment request is rejected as a duplicate. | Concurrency test with identical idempotency key; exactly 1 charge processed. |
| **D-03** | **JSON Payload Memory Exhaustion (JSON Bomb):** Attacker posts a $100\text{ MB}$ nested JSON payload, crashing Node.js event loop. | High | Low | `express.json({ limit: '10kb' })` immediately terminates oversized payloads with HTTP 413 Payload Too Large. | Integration test sending $1\text{ MB}$ payload; verifies immediate 413 rejection. |

---

### 2.6 Elevation of Privilege (Access Control & IDOR)

| Threat ID | Threat & Attack Vector | Impact | Likelihood | Architectural Counter-Measure | Verification / Test |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **E-01** | **Role Manipulation via Registration:** User posts `{ "role": "admin" }` during signup to gain admin powers. | Critical | High | Registration schema in `@railway/shared` omits `role`. Backend hardcodes `role = 'passenger'` for all self-registrations. | Pen-test test case submitting `{ role: "admin" }`; verifies user is created as `passenger`. |
| **E-02** | **Insecure Direct Object Reference (IDOR):** Passenger changes URL to `/api/v1/bookings/:otherUserBookingId` to read or cancel someone else's trip. | High | High | `assertBookingOwnership()` middleware validates `booking.userId === req.user.id`. Unauthorized access returns HTTP `403 Forbidden`. | Integration test verifying Passenger A cannot read Passenger B's booking. |

---

*This threat model establishes the mandatory testing and verification gates before production deployment.*
