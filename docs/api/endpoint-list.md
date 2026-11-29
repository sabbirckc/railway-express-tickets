# Comprehensive API Endpoint Catalog

**System:** Production Railway Ticket Booking System (`railway-express-tickets`)  
**Base Path:** `/api/v1`  
**Author:** Senior API Architect  
**Status:** Approved Endpoint Catalog  
**Date:** 2026-11-29  

---

## 1. Endpoint Index by Domain Module

| # | Module | Method | Endpoint Path | Access Level | Description |
| :-: | :--- | :---: | :--- | :---: | :--- |
| **1** | **Authentication** | `POST` | `/api/v1/auth/register` | Public | Register new passenger account |
| **2** | | `POST` | `/api/v1/auth/login` | Public | Authenticate user & issue session cookie |
| **3** | | `POST` | `/api/v1/auth/logout` | Authenticated | Terminate session & clear cookie |
| **4** | | `GET` | `/api/v1/auth/me` | Authenticated | Retrieve current authenticated user |
| **5** | **Stations** | `GET` | `/api/v1/stations` | Public | List all active stations with search/filter |
| **6** | | `GET` | `/api/v1/stations/:id` | Public | Get station details by ID or code |
| **7** | **Trains** | `GET` | `/api/v1/trains` | Public | List trains and rolling stock |
| **8** | | `GET` | `/api/v1/trains/:id` | Public | Get train details (name, number, capacity) |
| **9** | **Coaches** | `GET` | `/api/v1/trains/:trainId/coaches` | Public | Get coaches assigned to a train |
| **10** | **Routes** | `GET` | `/api/v1/routes` | Public | List geographical routes |
| **11** | | `GET` | `/api/v1/routes/:id` | Public | Get route details with ordered stops |
| **12** | **Schedules (Trips)**| `GET` | `/api/v1/trips` | Public | List scheduled trips (paginated, date filter) |
| **13** | | `GET` | `/api/v1/trips/:id` | Public | Get trip details and timings |
| **14** | **Train Search** | `GET` | `/api/v1/search/trips` | Public | Search point-to-point trips by route & date |
| **15** | **Seat Availability**| `GET` | `/api/v1/trips/:tripId/seats`| Public | Visual 100-seat occupancy matrix |
| **16** | **Seat Holds** | `POST` | `/api/v1/reservations/hold` | `passenger`, `admin`| Acquire atomic 10-minute hold |
| **17** | | `DELETE`| `/api/v1/reservations/hold/:id`| `passenger`, `admin`| Explicitly cancel/release an active hold |
| **18** | **Bookings** | `GET` | `/api/v1/bookings/:id` | Owner / `admin` | Get booking status, details & tickets |
| **19** | **Payments** | `POST` | `/api/v1/payments/checkout` | `passenger`, `admin`| Process checkout (Simulated gateway) |
| **20** | | `GET` | `/api/v1/payments/:id` | Owner / `admin` | View payment ledger transaction details |
| **21** | **Tickets** | `GET` | `/api/v1/tickets/:ticketNumber`| Authenticated | View digital e-ticket and QR hash |
| **22** | | `GET` | `/api/v1/bookings/:ref/tickets`| Owner / `admin` | Get all tickets under a booking reference |
| **23** | **Passenger Profile**| `GET` | `/api/v1/users/profile` | Authenticated | View authenticated user profile |
| **24** | | `PATCH` | `/api/v1/users/profile` | Authenticated | Update user profile (name, phone) |
| **25** | | `GET` | `/api/v1/users/bookings` | `passenger`, `admin`| Paginated personal booking history |
| **26** | **Operator Manifests**| `GET` | `/api/v1/operator/trips/:id/manifest`| `operator`, `admin`| View passenger manifest for a trip |
| **27** | | `PATCH` | `/api/v1/operator/trips/:id/status`| `operator`, `admin`| Update operational status & delay mins |
| **28** | **Admin Management**| `POST` | `/api/v1/admin/stations` | `admin` | Create new station |
| **29** | | `PUT` | `/api/v1/admin/stations/:id` | `admin` | Update station details |
| **30** | | `POST` | `/api/v1/admin/trains` | `admin` | Create train profile |
| **31** | | `POST` | `/api/v1/admin/routes` | `admin` | Create route with stops |
| **32** | | `POST` | `/api/v1/admin/trips` | `admin` | Create scheduled trip |
| **33** | | `GET` | `/api/v1/admin/refunds` | `admin` | View queued 48-hour refund requests |
| **34** | | `GET` | `/api/v1/admin/audit-logs` | `admin` | View operational and security audit logs |

---

## 2. Detailed Endpoint Contracts

### 2.1 Module: Train Search (`GET /api/v1/search/trips`)
- **Query Parameters:**
  - `originCode`: `string` (Required, uppercase station code, e.g. `DA`)
  - `destinationCode`: `string` (Required, uppercase station code, e.g. `CTG`)
  - `journeyDate`: `string` (Required, ISO date `YYYY-MM-DD`, e.g. `2026-12-05`)
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": [
      {
        "tripId": "656e1001a1b2c3d4e5f60001",
        "trainNumber": "701",
        "trainName": "Suborno Express",
        "origin": { "id": "656e1002a1b2c3d4e5f60002", "code": "DA", "name": "Dhaka Kamalapur" },
        "destination": { "id": "656e1003a1b2c3d4e5f60003", "code": "CTG", "name": "Chattogram" },
        "departureTime": "2026-12-05T07:00:00.000Z",
        "arrivalTime": "2026-12-05T12:15:00.000Z",
        "durationMinutes": 315,
        "baseFare": 450.00,
        "totalSeats": 100,
        "availableSeats": 84,
        "status": "SCHEDULED",
        "delayMinutes": 0
      }
    ]
  }
  ```

---

### 2.2 Module: Seat Availability (`GET /api/v1/trips/:tripId/seats`)
- **Path Parameters:** `tripId`: `string` (ObjectId)
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "tripId": "656e1001a1b2c3d4e5f60001",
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

---

### 2.3 Module: Seat Holds (`POST /api/v1/reservations/hold`)
- **Headers:** `Idempotency-Key: <UUID>`
- **Request Body:**
  ```json
  {
    "tripId": "656e1001a1b2c3d4e5f60001",
    "seatNumbers": [14, 15],
    "passengers": [
      { "fullName": "Rahim Ahmed", "age": 32, "gender": "MALE" },
      { "fullName": "Karim Ahmed", "age": 28, "gender": "MALE" }
    ]
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "data": {
      "bookingId": "656e2001a1b2c3d4e5f60010",
      "bookingRef": "BK-8F12D4",
      "tripId": "656e1001a1b2c3d4e5f60001",
      "seatNumbers": [14, 15],
      "totalAmount": 900.00,
      "status": "PENDING",
      "expiresAt": "2026-11-29T23:55:00.000Z",
      "holdDurationSeconds": 600
    }
  }
  ```
- **Collision Error (`409 Conflict`):**
  ```json
  {
    "success": false,
    "error": {
      "code": "SEAT_ALREADY_HELD",
      "message": "One or more requested seats are no longer available. Please select alternative seats.",
      "details": { "unavailableSeats": [14] },
      "timestamp": "2026-11-29T23:45:00.000Z",
      "traceId": "req-9b1deb4d"
    }
  }
  ```

---

### 2.4 Module: Payments (`POST /api/v1/payments/checkout`)
- **Headers:** `Idempotency-Key: <UUID>`
- **Request Body:**
  ```json
  {
    "bookingId": "656e2001a1b2c3d4e5f60010",
    "provider": "SIMULATED",
    "simulateFailure": false,
    "testCardNumber": "4242••••••••4242"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "paymentId": "656e3001a1b2c3d4e5f60020",
      "bookingId": "656e2001a1b2c3d4e5f60010",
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
- **Post-Expiration Refund Notification (`422 Unprocessable Entity`):**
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
      "timestamp": "2026-11-29T23:45:00.000Z",
      "traceId": "req-e8d6b974"
    }
  }
  ```

---

*This document catalogizes all 34 REST API endpoints across the 15 functional modules.*
