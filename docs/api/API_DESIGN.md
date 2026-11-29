# REST API Architecture & Specification

**System:** Production Railway Ticket Booking System (`railway-express-tickets`)  
**Base Path:** `/api/v1`  
**Protocol:** HTTPS / REST over JSON  
**Author:** Senior API Architect  
**Status:** Approved Specification  
**Date:** 2026-11-29  

---

## 1. Global API Standards

### 1.1 Standard Envelopes

Every API response follows a standardized JSON envelope.

#### Success Envelope (`ApiSuccessResponse<T>`)
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```
*(The `meta` object is included for paginated collections).*

#### Error Envelope (`ApiErrorResponse`)
```json
{
  "success": false,
  "error": {
    "code": "SEAT_ALREADY_HELD",
    "message": "Seat #14 is already held by another passenger",
    "details": null,
    "timestamp": "2026-11-29T22:30:00.000Z",
    "traceId": "req-9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
  }
}
```

### 1.2 Common HTTP Status Codes

| Code | Meaning | Usage |
| :--- | :--- | :--- |
| `200 OK` | Success | Read, update, or action completed successfully. |
| `201 Created` | Created | Resource (booking, hold, user) created successfully. |
| `400 Bad Request` | Validation Error | Payload failed Zod schema parsing. |
| `401 Unauthorized` | Unauthenticated | Missing or invalid Better Auth session cookie. |
| `403 Forbidden` | Unauthorized Role | Authenticated user lacks required RBAC role. |
| `404 Not Found` | Not Found | Resource ID does not exist. |
| `409 Conflict` | Concurrency Conflict | Seat already held or booked by another transaction. |
| `422 Unprocessable`| Business Violation | Action violates business rules (e.g. hold expired). |
| `429 Too Many Req` | Rate Limited | Request rate quota exceeded. |
| `500 Server Error` | Internal Failure | Unhandled server error. |

### 1.3 Standard Headers
- `Content-Type: application/json`
- `Idempotency-Key`: UUID string required on state-mutating requests (`POST /reservations/hold`, `POST /payments/checkout`).
- `X-Trace-Id`: Generated or forwarded correlation ID for request tracing.

---

## 2. API Modules & Endpoint Catalog

```
/api/v1/
├── auth/            # Better Auth registration, login, logout, session
├── users/           # User profile and booking history
├── stations/        # Station directory
├── trains/          # Train rolling stock catalog
├── routes/          # Geographic route definitions
├── trips/           # Scheduled train runs & departures
├── search/          # Point-to-point schedule search
├── reservations/    # Atomic 10-minute seat holds
├── bookings/        # Customer booking lifecycle
├── payments/        # Simulated checkout and verification
├── tickets/         # Digital e-tickets and QR verification
├── cancellations/   # Cancellation processing (MVP: Final sales policy)
└── admin/           # Master data, operator manifests, and delay status
```

---

## 3. Detailed Endpoint Specifications

### Module 1: Authentication

#### 1.1 Register Passenger Account
- **Method / URL:** `POST /api/v1/auth/register`
- **Auth:** Public
- **Zod Schema:**
  ```typescript
  const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(100),
    fullName: z.string().min(2).max(150),
    phone: z.string().regex(/^\+?[0-9]{10,15}$/).optional(),
  });
  ```
- **Responses:**
  - `201 Created`: Returns newly created user object (excluding `password_hash`).
  - `400 Bad Request`: Validation failure.
  - `409 Conflict`: `USER_EMAIL_EXISTS`.

#### 1.2 Login User
- **Method / URL:** `POST /api/v1/auth/login`
- **Auth:** Public
- **Request:** `{ "email": "passenger@example.com", "password": "SecurePassword123!" }`
- **Responses:**
  - `200 OK`: Sets secure, HTTP-only session cookie (`Set-Cookie: session=...; HttpOnly; SameSite=Strict`).
  - `401 Unauthorized`: `INVALID_CREDENTIALS`.

#### 1.3 Logout User
- **Method / URL:** `POST /api/v1/auth/logout`
- **Auth:** Authenticated
- **Responses:**
  - `200 OK`: Clears session cookie and invalidates session record.

#### 1.4 Get Current Session User
- **Method / URL:** `GET /api/v1/auth/me`
- **Auth:** Authenticated
- **Responses:**
  - `200 OK`: Returns current user details and role (`passenger`, `operator`, `admin`).
  - `401 Unauthorized`: Missing or invalid session.

---

### Module 2: Users

#### 2.1 Get Current User Profile
- **Method / URL:** `GET /api/v1/users/profile`
- **Auth:** Authenticated (`passenger`, `operator`, `admin`)
- **Responses:**
  - `200 OK`: User profile object.

#### 2.2 Update User Profile
- **Method / URL:** `PATCH /api/v1/users/profile`
- **Auth:** Authenticated
- **Request:** `{ "fullName": "Rahim Ahmed", "phone": "+8801711000000" }`
- **Responses:**
  - `200 OK`: Updated profile.
  - `400 Bad Request`: Validation error.

#### 2.3 Get User Bookings (Paginated)
- **Method / URL:** `GET /api/v1/users/bookings?page=1&limit=10&status=CONFIRMED`
- **Auth:** Passenger / Admin
- **Query Params:**
  - `page`: Integer (default 1)
  - `limit`: Integer (default 10, max 50)
  - `status`: Optional filter (`PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`)
- **Responses:**
  - `200 OK`: Paginated list of booking records with tickets and schedule details.

---

### Module 3: Stations

#### 3.1 List All Stations
- **Method / URL:** `GET /api/v1/stations`
- **Auth:** Public
- **Query Params:** `query` (optional search by name/city), `division` (optional)
- **Responses:**
  - `200 OK`: Array of stations (`id`, `code`, `name`, `city`, `division`).

#### 3.2 Get Station by ID
- **Method / URL:** `GET /api/v1/stations/:id`
- **Auth:** Public
- **Responses:**
  - `200 OK`: Station object.
  - `404 Not Found`: `STATION_NOT_FOUND`.

---

### Module 4: Trains

#### 4.1 List Trains
- **Method / URL:** `GET /api/v1/trains`
- **Auth:** Public
- **Responses:**
  - `200 OK`: List of trains (`id`, `trainNumber`, `trainName`, `totalSeats: 100`).

#### 4.2 Get Train Details
- **Method / URL:** `GET /api/v1/trains/:id`
- **Auth:** Public
- **Responses:**
  - `200 OK`: Train details including coaches and seat layout.
  - `404 Not Found`: `TRAIN_NOT_FOUND`.

---

### Module 5: Routes

#### 5.1 List Routes
- **Method / URL:** `GET /api/v1/routes`
- **Auth:** Public
- **Responses:**
  - `200 OK`: List of routes with origin and destination stations.

#### 5.2 Get Route Details
- **Method / URL:** `GET /api/v1/routes/:id`
- **Auth:** Public
- **Responses:**
  - `200 OK`: Route details with ordered sequence of stations (`route_stations`).

---

### Module 6: Trips (Schedules)

#### 6.1 List Scheduled Trips
- **Method / URL:** `GET /api/v1/trips?page=1&limit=20&date=2026-12-05`
- **Auth:** Public
- **Responses:**
  - `200 OK`: Paginated list of scheduled trips.

#### 6.2 Get Trip by ID
- **Method / URL:** `GET /api/v1/trips/:id`
- **Auth:** Public
- **Responses:**
  - `200 OK`: Trip details (departure, arrival, train info, base fare, status).
  - `404 Not Found`: `TRIP_NOT_FOUND`.

---

### Module 7: Search

#### 7.1 Search Point-to-Point Train Trips
- **Method / URL:** `GET /api/v1/search/trips`
- **Auth:** Public
- **Query Params:**
  - `originCode`: Station code string (e.g., `DA`)
  - `destinationCode`: Station code string (e.g., `CTG`)
  - `journeyDate`: ISO date string `YYYY-MM-DD` (e.g., `2026-12-05`)
- **Responses:**
  - `200 OK`: Array of available trip objects:
    ```json
    {
      "success": true,
      "data": [
        {
          "tripId": "7b58742c-29b6-4b82-9598-12e34bfb5db0",
          "trainNumber": "701",
          "trainName": "Suborno Express",
          "origin": { "code": "DA", "name": "Dhaka Kamalapur" },
          "destination": { "code": "CTG", "name": "Chattogram" },
          "departureTime": "2026-12-05T07:00:00.000Z",
          "arrivalTime": "2026-12-05T12:15:00.000Z",
          "durationMinutes": 315,
          "baseFare": 450.00,
          "totalSeats": 100,
          "availableSeats": 84,
          "status": "SCHEDULED"
        }
      ]
    }
    ```
  - `400 Bad Request`: Missing or invalid query parameters.

---

### Module 8: Seat Availability

#### 8.1 Get Visual Seat Map Matrix
- **Method / URL:** `GET /api/v1/trips/:tripId/seats`
- **Auth:** Public
- **Description:** Returns the complete 100-seat layout for the trip with live status evaluation (`AVAILABLE`, `HELD`, `BOOKED`).
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "data": {
        "tripId": "7b58742c-29b6-4b82-9598-12e34bfb5db0",
        "totalSeats": 100,
        "availableCount": 84,
        "seats": [
          { "seatNumber": 1, "seatLabel": "1", "status": "AVAILABLE" },
          { "seatNumber": 14, "seatLabel": "14", "status": "HELD" },
          { "seatNumber": 42, "seatLabel": "42", "status": "BOOKED" }
        ]
      }
    }
    ```
  - `404 Not Found`: `TRIP_NOT_FOUND`.

---

### Module 9: Reservations (Seat Holds)

#### 9.1 Acquire 10-Minute Seat Hold
- **Method / URL:** `POST /api/v1/reservations/hold`
- **Auth:** Passenger / Admin
- **Headers:** `Idempotency-Key: <UUID>`
- **Zod Schema:**
  ```typescript
  const createHoldSchema = z.object({
    tripId: z.string().uuid(),
    seatNumbers: z.array(z.number().int().min(1).max(100)).min(1),
    passengers: z.array(z.object({
      fullName: z.string().min(2).max(150),
      age: z.number().int().min(0).max(120),
      gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    })).min(1),
  }).refine((data) => data.seatNumbers.length === data.passengers.length, {
    message: "Passenger count must match seat count",
  });
  ```
- **Responses:**
  - `201 Created`:
    ```json
    {
      "success": true,
      "data": {
        "bookingId": "8f12d4a1-026c-4861-a537-4bfcf87b21e8",
        "bookingRef": "BK-8F12D4",
        "tripId": "7b58742c-29b6-4b82-9598-12e34bfb5db0",
        "seatNumbers": [14, 15],
        "totalAmount": 900.00,
        "status": "PENDING",
        "expiresAt": "2026-11-29T22:40:00.000Z",
        "holdDurationSeconds": 600
      }
    }
    ```
  - `400 Bad Request`: Validation failure.
  - `409 Conflict`: `SEAT_ALREADY_HELD` (Another user grabbed the seat).
  - `422 Unprocessable`: `TRIP_DEPARTED` or `SEAT_NOT_EXIST`.

#### 9.2 Release Active Seat Hold
- **Method / URL:** `DELETE /api/v1/reservations/hold/:bookingId`
- **Auth:** Passenger / Admin
- **Responses:**
  - `200 OK`: Hold released; seats returned to available pool.
  - `400 Bad Request`: Booking is already confirmed and cannot be released.

---

### Module 10: Bookings

#### 10.1 Get Booking Details
- **Method / URL:** `GET /api/v1/bookings/:id`
- **Auth:** Authenticated (Owner of booking or Admin)
- **Responses:**
  - `200 OK`: Booking object including passengers, seat reservations, and payment status.
  - `403 Forbidden`: `ACCESS_DENIED`.
  - `404 Not Found`: `BOOKING_NOT_FOUND`.

---

### Module 11: Payments

#### 11.1 Process Booking Payment (Simulated Provider)
- **Method / URL:** `POST /api/v1/payments/checkout`
- **Auth:** Passenger / Admin
- **Headers:** `Idempotency-Key: <UUID>`
- **Zod Schema:**
  ```typescript
  const checkoutSchema = z.object({
    bookingId: z.string().uuid(),
    provider: z.enum(['SIMULATED']),
    simulateFailure: z.boolean().default(false),
    testCardNumber: z.string().optional(),
  });
  ```
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "data": {
        "paymentId": "517448bf-7c85-484a-9db1-35b8004f2911",
        "bookingId": "8f12d4a1-026c-4861-a537-4bfcf87b21e8",
        "bookingRef": "BK-8F12D4",
        "status": "COMPLETED",
        "amount": 900.00,
        "transactionRef": "TXN-SIM-2026-928192",
        "tickets": [
          {
            "ticketNumber": "TKT-2026-001928",
            "seatNumber": 14,
            "passengerName": "Rahim Ahmed"
          },
          {
            "ticketNumber": "TKT-2026-001929",
            "seatNumber": 15,
            "passengerName": "Karim Ahmed"
          }
        ]
      }
    }
    ```
  - `400 Bad Request`: Invalid parameters.
  - `402 Payment Required`: `PAYMENT_DECLINED` (Simulated failure selected).
  - `422 Unprocessable Entity`: `SEAT_UNAVAILABLE_REFUND_PENDING` (Hold expired or seat unavailable; queues a pending refund):
    ```json
    {
      "success": false,
      "error": {
        "code": "SEAT_UNAVAILABLE_REFUND_PENDING",
        "message": "Ticket is not available anymore. Your money will be refunded in 48 hours.",
        "details": {
          "refundStatus": "PENDING",
          "refundWindowHours": 48
        },
        "timestamp": "2026-11-29T23:05:00.000Z",
        "traceId": "req-e8d6b974"
      }
    }
    ```

#### 11.2 Get Payment Details
- **Method / URL:** `GET /api/v1/payments/:id`
- **Auth:** Authenticated
- **Responses:**
  - `200 OK`: Payment ledger record.

---

### Module 12: Tickets

#### 12.1 Get Ticket by Ticket Number
- **Method / URL:** `GET /api/v1/tickets/:ticketNumber`
- **Auth:** Authenticated
- **Responses:**
  - `200 OK`: Full ticket representation including train, departure/arrival timestamps, seat number, passenger name, QR code hash, and payment summary.
  - `404 Not Found`: `TICKET_NOT_FOUND`.

#### 12.2 Get Tickets by Booking Reference
- **Method / URL:** `GET /api/v1/bookings/:bookingRef/tickets`
- **Auth:** Authenticated
- **Responses:**
  - `200 OK`: Array of confirmed tickets for that booking.

---

### Module 13: Cancellations (Policy Endpoint)

#### 13.1 Request Ticket Cancellation
- **Method / URL:** `POST /api/v1/cancellations`
- **Auth:** Passenger / Admin
- **Description:** Formally documents the cancellation contract. For the MVP, returns an unprocessable entity status enforcing the approved final sales policy.
- **Request:** `{ "ticketId": "<UUID>", "reason": "Change of plans" }`
- **Responses:**
  - `422 Unprocessable Entity`:
    ```json
    {
      "success": false,
      "error": {
        "code": "CANCELLATION_NOT_PERMITTED",
        "message": "Ticket cancellations and refunds are not supported in the MVP. All purchases are final.",
        "details": null,
        "timestamp": "2026-11-29T22:30:00.000Z",
        "traceId": "req-c1234"
      }
    }
    ```

---

### Module 14: Operator & Admin Management

#### 14.1 Get Passenger Manifest for a Trip
- **Method / URL:** `GET /api/v1/admin/operator/trips/:tripId/manifest`
- **Auth:** Operator / Admin
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "data": {
        "tripId": "7b58742c-29b6-4b82-9598-12e34bfb5db0",
        "trainNumber": "701",
        "totalConfirmed": 84,
        "passengers": [
          {
            "seatNumber": 14,
            "passengerName": "Rahim Ahmed",
            "age": 32,
            "ticketNumber": "TKT-2026-001928",
            "bookingRef": "BK-8F12D4",
            "contactPhone": "+8801711000000"
          }
        ]
      }
    }
    ```

#### 14.2 Update Trip Operational Status
- **Method / URL:** `PATCH /api/v1/admin/operator/trips/:tripId/status`
- **Auth:** Operator / Admin
- **Request:**
  ```json
  {
    "status": "DELAYED",
    "delayMinutes": 25,
    "announcement": "Delayed due to signal maintenance at Tongi"
  }
  ```
- **Responses:**
  - `200 OK`: Updated trip status.
  - `400 Bad Request`: Invalid status transition.

#### 14.3 Create Station (Admin)
- **Method / URL:** `POST /api/v1/admin/stations`
- **Auth:** Admin
- **Request:** `{ "code": "SYL", "name": "Sylhet Junction", "city": "Sylhet", "division": "Sylhet" }`
- **Responses:**
  - `201 Created`: Station created.

#### 14.4 Create Scheduled Trip (Admin)
- **Method / URL:** `POST /api/v1/admin/trips`
- **Auth:** Admin
- **Request:**
  ```json
  {
    "trainId": "<UUID>",
    "routeId": "<UUID>",
    "departureTime": "2026-12-05T07:00:00.000Z",
    "arrivalTime": "2026-12-05T12:15:00.000Z",
    "baseFare": 450.00
  }
  ```
- **Responses:**
  - `201 Created`: Scheduled trip created.
