# REST API Specification & Shared Communication Contract

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Base Path:** `/api/v1`  
**Communication Protocol:** HTTPS / JSON REST  
**Contract Package:** `@railway/shared` (Strict Zod Schemas + Inferred DTOs)  
**Architecture Role:** Senior API Architect  
**Status:** Approved Specification Baseline  
**Date:** 2026-11-29  

---

## 1. Global API Standards & Protocols

In compliance with **ADR-004**, all communication between the Next.js frontend (`apps/web`) and the Express.js backend (`apps/api`) is mediated exclusively through typed REST contracts defined in `@railway/shared`.

### 1.1 Core API Principles
1. **Zero Direct Prisma Exposure:** Database records and internal MongoDB ObjectIds are never returned raw to the client. Responses are serialized into strictly typed DTOs.
2. **Dual-Layer Validation:**
   - **Frontend:** React Hook Form binds to shared Zod schemas in `@railway/shared` for instant user feedback.
   - **Backend:** Express middleware parses incoming `body`, `query`, and `params` through the identical Zod schemas before hitting controllers.
3. **Deterministic Idempotency:** State-mutating requests (`POST /reservations/hold`, `POST /payments/checkout`) mandate an `Idempotency-Key: <UUID>` header.
4. **Standard Pagination Envelope:** All list queries accept `page` (default: 1) and `limit` (default: 20, max: 50) and return unified pagination metadata.

---

## 2. Standardized Response Envelopes

### 2.1 Success Response Envelope (`ApiSuccessResponse<T>`)
Every successful API execution returns a consistent JSON envelope:

```typescript
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}
```

#### Example Paginated Success:
```json
{
  "success": true,
  "data": [
    {
      "tripId": "656e1001a1b2c3d4e5f60001",
      "trainNumber": "701",
      "trainName": "Suborno Express",
      "departureTime": "2026-12-05T07:00:00.000Z",
      "arrivalTime": "2026-12-05T12:15:00.000Z",
      "availableSeats": 84,
      "baseFare": 450.00
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 4,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

---

### 2.2 Error Response Envelope (`ApiErrorResponse`)
All operational, validation, and system failures conform to a single envelope:

```typescript
export interface ValidationErrorDetail {
  field: string;
  message: string;
  code: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;           // Machine-readable uppercase error slug
    message: string;        // Human-readable message safe for client display
    details?: ValidationErrorDetail[] | Record<string, unknown> | null;
    timestamp: string;      // ISO-8601 UTC string
    traceId: string;        // Unique request correlation identifier
  };
}
```

---

## 3. Standard HTTP Status Code & Error Mapping

| HTTP Status | Error Code Slug | Scenario / Trigger | Client Display / Recovery Action |
| :--- | :--- | :--- | :--- |
| **`200 OK`** | — | Successful read, update, or action. | Display returned data. |
| **`201 Created`** | — | Resource created (hold, user, booking). | Proceed to next flow step. |
| **`400 Bad Request`** | `VALIDATION_ERROR` | Payload failed Zod schema parsing. | Inline form validation errors. |
| **`401 Unauthorized`** | `AUTHENTICATION_REQUIRED` | Missing or invalid Better Auth session. | Redirect to Login modal. |
| **`403 Forbidden`** | `INSUFFICIENT_PERMISSIONS` | Authenticated role lacks permission. | Display access denied banner. |
| **`404 Not Found`** | `RESOURCE_NOT_FOUND` | Station, trip, or booking ID does not exist. | Display 404 empty state. |
| **`409 Conflict`** | `SEAT_ALREADY_HELD` | Concurrency lock collision on seat. | Show collision alert; refresh seat map. |
| **`422 Unprocessable`** | `SEAT_UNAVAILABLE_REFUND_PENDING` | Payment completed after hold expired. | Show: *"Ticket is not available anymore. Your money will be refunded in 48 hours."* |
| **`429 Too Many Req`**| `RATE_LIMIT_EXCEEDED` | Exceeded rate limit quota. | Display retry countdown. |
| **`500 Server Error`** | `INTERNAL_SERVER_ERROR` | Unhandled server exception. | Generic error toast with `traceId`. |

---

## 4. Architectural Data Flow & DTO Mapping

```
[Next.js Client]
       │
       ▼ (Validates Form via @railway/shared Zod Schema)
[HTTP Request + JSON] (Headers: Idempotency-Key, Cookie)
       │
       ▼
[Express Global Middleware] (Helmet, CORS, Rate Limit)
       │
       ▼
[Zod Validation Middleware] (Validates req.body, req.query, req.params)
       │  └─► If invalid: Returns 400 VALIDATION_ERROR
       ▼
[Better Auth Session Guard] (Verifies Session Cookie & Injects req.user)
       │  └─► If invalid: Returns 401 AUTHENTICATION_REQUIRED
       ▼
[RBAC Role Guard] (Verifies req.user.role in ['passenger', 'operator', 'admin'])
       │  └─► If invalid: Returns 403 INSUFFICIENT_PERMISSIONS
       ▼
[Domain Controller] (Extracts sanitized DTO)
       │
       ▼
[Domain Service] (Pure business logic, seat hold engine, transactions)
       │
       ▼
[Prisma Client (MongoDB)] (MongoDB Atlas Replica Set Operations)
       │
       ▼
[DTO Serializer] (Strips internal DB fields, formats dates and types)
       │
       ▼
[Response: ApiSuccessResponse<T>] ──► Returns 200/201 to Client
```

---

*This document establishes the official REST communication contract for Stage 6.*
