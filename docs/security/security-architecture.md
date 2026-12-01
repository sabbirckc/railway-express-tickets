# Security Architecture & Defense-in-Depth Specification

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Security Standard:** OWASP Top 10 (2021/2025) & Defense-in-Depth Compliance  
**Platform:** Next.js (Vercel) + Express.js (Container) + MongoDB Atlas (Prisma)  
**Role:** Senior Application Security Engineer  
**Status:** Approved Security Specification Baseline  
**Date:** 2026-11-30  

---

## 1. Security Architecture Overview

The system adopts a **Zero-Trust, Defense-in-Depth** model across all tiers:
1. **Network & Edge:** TLS 1.3, strict CORS allowlisting, and Helmet HTTP security headers.
2. **Application Boundary:** Centralized Zod payload validation, express rate limiting, and request payload caps.
3. **Identity & Access Management:** Better Auth session management over secure HTTP-only cookies and declarative Role-Based Access Control (RBAC).
4. **Transaction & Domain Engine:** Atomic seat locking, composite unique indexes, idempotency keys, and ownership validation guards.
5. **Data & Storage Tier:** MongoDB Atlas with least-privilege credentials, encrypted connections (`TLS/SSL`), and zero raw database error leakage.

```mermaid
flowchart TD
    Client["Browser / Client"] -->|HTTPS (TLS 1.3) + Cookie| WAF["Edge / Reverse Proxy / Cloudflare"]
    WAF -->|Rate Limited Requests| ExpressGateway["Express API Gateway"]
    
    subgraph SecurityPipeline["Express Security Pipeline"]
        Helmet["1. Helmet (CSP, HSTS, Frameguard)"]
        Cors["2. CORS (Explicit Origin Allowlist)"]
        BodyLimit["3. Payload Cap (express.json({ limit: '10kb' }))"]
        RateLimit["4. Express Rate Limiter (Auth & Booking)"]
        ZodValidator["5. Zod Input Schema Validator"]
        AuthGuard["6. Better Auth Session Verifier"]
        RBACGuard["7. RBAC & Resource Ownership Guard"]
    end
    
    ExpressGateway --> Helmet
    Helmet --> Cors
    Cors --> BodyLimit
    BodyLimit --> RateLimit
    RateLimit --> ZodValidator
    ZodValidator --> AuthGuard
    AuthGuard --> RBACGuard
    RBACGuard --> Service["Domain Services (Atomic Transactions)"]
    Service -->|Prisma TLS / MONGODB_URL| Atlas[(MongoDB Atlas Cluster)]
```

---

## 2. Authentication Security Architecture

### 2.1 Better Auth Integration & Storage
Authentication is managed via **Better Auth** using the **Prisma MongoDB adapter**:
- Authentication credentials (`User`, `Account`, `Session`, `Verification`) are persisted in MongoDB Atlas.
- Passwords are never stored in plaintext. Better Auth hashes passwords using **Argon2id** (memory-hard, resistant to GPU/ASIC brute-force attacks) with cryptographic salts.
- Authenticated state is maintained via **stateless, opaque session tokens** referenced against the database `sessions` collection.

### 2.2 Cookie Configuration & Cross-Domain Transport
Because the client (`apps/web` on Vercel) and API server (`apps/api` on container hosting) run on separate domains/subdomains:

```typescript
export const sessionCookieOptions = {
  httpOnly: true,                                   // Mitigates XSS token theft
  secure: process.env.NODE_ENV === 'production',    // Requires HTTPS in production
  sameSite: 'lax',                                  // 'lax' for shared root domain (.railway.com)
  domain: process.env.NODE_ENV === 'production' 
    ? '.railwayexpress.com'                         // Shared parent domain
    : undefined,
  maxAge: 7 * 24 * 60 * 60,                         // 7 days expiration
  path: '/',
};
```
*(For environments with completely decoupled third-party origins, cookies use `sameSite: 'none'` with `secure: true`).*

### 2.3 Session Expiration & Revocation Policies
- **Absolute Expiration:** 7 days from creation.
- **Idle Timeout:** 24 hours of inactivity.
- **Immediate Revocation:**
  - Upon user logout (`POST /api/v1/auth/logout`), the session record in MongoDB is deleted, rendering the cookie token invalid immediately.
  - Upon password reset or account compromise, all active sessions for the `userId` are purged (`deleteMany({ where: { userId } })`).

### 2.4 CORS Configuration
Wildcard `*` origins are strictly forbidden in production:
```typescript
import cors from 'cors';

export const corsMiddleware = cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'https://tickets.railwayexpress.com',
  ],
  credentials: true,                               // Allows transmission of session cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Trace-Id'],
  maxAge: 86400,                                   // 24 hours pre-flight caching
});
```

---

## 3. Authorization & Resource Ownership Architecture

The system enforces strictly three user roles:
1. `passenger`
2. `operator`
3. `admin`

### 3.1 Resource Ownership Guard (Anti-IDOR)
To prevent Insecure Direct Object References (IDOR), users cannot access or manipulate bookings simply by guessing or substituting another user's `bookingId`:

```typescript
export async function assertBookingOwnership(bookingId: string, user: { id: string; role: string }) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, userId: true },
  });

  if (!booking) {
    throw new NotFoundError('Booking not found');
  }

  // Admin has global oversight; passenger must be the verified owner
  if (user.role !== 'admin' && booking.userId !== user.id) {
    throw new ForbiddenError('You do not have permission to access this booking');
  }

  return booking;
}
```

---

## 4. API & Application-Layer Protection

### 4.1 Strict Zod Input Validation & NoSQL Injection Immunity
- **The Threat:** In NoSQL (MongoDB), attackers inject operator objects like `{ "$gt": "" }` into username or password fields to bypass authentication or extract data.
- **The Defense:** Zod schemas in `@railway/shared` strictly enforce primitive scalar types (`z.string()`, `z.number()`). If an attacker sends an object payload like `{ "email": { "$gt": "" } }`, Zod rejects the request at the entry gate with HTTP `400 Bad Request` before Prisma or MongoDB ever sees it.
- In addition, Prisma's MongoDB driver automatically parameterizes query arguments, preventing raw BSON injection.

### 4.2 Rate Limiting Architecture
Implemented using `express-rate-limit` with specialized tiers:

| Route Path | Rate Limit Window | Max Requests | Threat Mitigated |
| :--- | :--- | :---: | :--- |
| `/api/v1/auth/*` | 15 minutes | 5 requests | Credential stuffing, brute-force attacks |
| `/api/v1/search/*` | 1 minute | 30 requests | Automated schedule scraping, denial-of-service |
| `/api/v1/reservations/*` | 1 minute | 10 requests | Inventory hoarding, denial-of-inventory |
| `/api/v1/payments/*` | 1 minute | 10 requests | Carding attacks, duplicate transaction flooding |
| Global API fallback | 1 minute | 100 requests | General layer-7 volumetric flood |

### 4.3 Secure HTTP Headers (Helmet)
Express initializes `helmet` with custom directives:
```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", process.env.FRONTEND_URL || 'http://localhost:3000'],
      frameAncestors: ["'none'"],                  // Clickjacking defense
    },
  },
  hsts: {
    maxAge: 31536000,                              // 1 year Strict-Transport-Security
    includeSubDomains: true,
    preload: true,
  },
  frameguard: { action: 'deny' },
  noSniff: true,                                   // X-Content-Type-Options: nosniff
  xssFilter: true,
}));
```

### 4.4 Request Size Limits & Memory DoS Prevention
Express body parsers are restricted to 10 kilobytes to prevent memory exhaustion via multi-megabyte JSON payloads:
```typescript
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
```

### 4.5 Error Information Leakage & Sanitization
The global Express error middleware catches all exceptions:
- In production, database query errors, MongoDB driver internals, and server stack traces are logged internally with a `traceId`.
- The client receives only sanitized error envelopes:
  ```json
  {
    "success": false,
    "error": {
      "code": "INTERNAL_SERVER_ERROR",
      "message": "An unexpected error occurred. Please quote trace ID req-9b1deb4d to support.",
      "details": null,
      "timestamp": "2026-11-30T02:45:00.000Z",
      "traceId": "req-9b1deb4d"
    }
  }
  ```

---

## 5. Booking & Financial Transaction Security

### 5.1 Concurrency & Double-Booking Protection
- Enforced at the persistence layer via MongoDB's composite unique index:
  ```prisma
  @@unique([tripId, seatNumber])
  ```
- Any competing write immediately fails with duplicate key error `E11000` / `P2002` $\rightarrow$ returned to the client as HTTP `409 Conflict`. Double-booking is physically impossible.

### 5.2 Idempotency Key Architecture
- Checkout requests (`POST /api/v1/payments/checkout`) mandate an `Idempotency-Key` header.
- The `payments` collection enforces a unique index on `idempotency_key`.
- If a passenger double-clicks "Pay Now" or their mobile connection drops and retries, the second request collides on `idempotency_key`, preventing duplicate charges and returning the existing transaction result.

### 5.3 Expired Hold & Stale Payment Defense
- In the payment verification transaction:
  ```typescript
  if (booking.expiresAt && booking.expiresAt <= new Date()) {
    // Record pending refund and reject ticket issuance
    await prisma.refund.create({
      data: {
        bookingId: booking.id,
        amount: booking.totalAmount,
        status: 'PENDING',
        reason: 'SEAT_UNAVAILABLE_AFTER_PAYMENT',
      }
    });
    throw new UnprocessableEntityError(
      'Ticket is not available anymore. Your money will be refunded in 48 hours.',
      'SEAT_UNAVAILABLE_REFUND_PENDING'
    );
  }
  ```

---

## 6. Database & MongoDB Atlas Security

1. **Restricted Least-Privilege Role:**
   - The application database user is granted read and write permissions strictly scoped to the `railway_express_tickets` database (`readWrite@railway_express_tickets`).
   - Cluster administrative privileges (`dbAdminAnyDatabase`, `clusterAdmin`) are strictly disabled.
2. **Environment Variable Hygiene:**
   - The `MONGODB_URL` connection string contains sensitive cluster credentials and must **never** be committed to version control.
   - Guarded via `.gitignore` and managed through deployment environment secrets (Vercel Secrets / Railway Environment Variables).
3. **Atlas Network Access:**
   - Direct public access is disabled; IP access lists restrict connections to verified application server IP CIDR ranges or secured through MongoDB Atlas VPC peering.

---

*This document establishes the official security architecture and defense-in-depth controls for the Railway Ticket Booking System.*
