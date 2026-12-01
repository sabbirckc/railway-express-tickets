# Acceptance Criteria Specifications

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Railway Transportation & Ticketing  
**Author:** Senior QA Architect & Product Owner  
**Status:** Approved Acceptance Test Suite (Stage 3.1)  
**Date:** 2026-11-30  

---

## 1. Overview & Verification Standards

All acceptance criteria in this document are specified using formal **Given / When / Then** Gherkin notation.

### Verification Rules
1. **Zero Subjectivity:** Subjective terms such as "fast", "user-friendly", "robust", or "graceful" are forbidden. Every criterion specifies exact HTTP status codes, error payload schemas, database states, response time thresholds ($P_{95} \le 300\text{ ms}$, $P_{99} \le 500\text{ ms}$), or visual UI elements.
2. **Standard Error Envelope:** All error responses must adhere strictly to the shared envelope:
   ```json
   {
     "success": false,
     "error": {
       "code": "STRING_ENUM",
       "message": "Human readable description",
       "details": []
     }
   }
   ```
3. **Traceability:** Every test scenario carries an explicit identifier formatted as `AC-001`, `AC-002`, `AC-003`, etc.

---

## 2. Passenger Acceptance Criteria

### UC-001: Register Account

#### AC-001: Successful Account Registration
```gherkin
Given a guest user is on the registration page "/register"
And no account exists with email "passenger@example.com"
When the user submits the registration form with:
  | field       | value                  |
  | name        | "Rahim Ahmed"          |
  | email       | "passenger@example.com"|
  | phone       | "+8801712345678"       |
  | password    | "SecurePass123!"       |
Then the server shall respond with HTTP status code 201 Created
And the response body shall match:
  | field              | expected                   |
  | success            | true                       |
  | data.user.email    | "passenger@example.com"    |
  | data.user.role     | "passenger"                |
And a new document shall exist in the "users" collection with "role" equal to "passenger"
And the password in the database shall be hashed with Argon2id or bcrypt (not plaintext)
And the HTTP response shall contain a "Set-Cookie" header containing session token with attributes "HttpOnly", "SameSite=Lax", and "Path=/"
And the user is redirected to the dashboard page within 1000 ms.
```

#### AC-002: Duplicate Email Registration (Failure)
```gherkin
Given a user already exists in the "users" collection with email "existing@example.com"
When a guest submits the registration form with email "existing@example.com" and valid details
Then the server shall respond with HTTP status code 409 Conflict
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "EMAIL_ALREADY_EXISTS"     |
  | error.message      | "An account with this email already exists" |
And no additional user record shall be inserted into the "users" collection.
```

#### AC-003: Invalid Registration Input Validation (Boundary)
```gherkin
Given a guest user is on the registration page
When the user submits a registration payload where:
  | field    | value        | defect                     |
  | email    | "not-an-email"| invalid email format       |
  | password | "short"      | less than 8 characters     |
Then the server shall respond with HTTP status code 400 Bad Request
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "VALIDATION_ERROR"         |
And "error.details" shall contain field-specific validation errors for "email" and "password".
```

---

### UC-002: Login

#### AC-004: Successful Login
```gherkin
Given an active user exists with email "user@example.com" and password "ValidPassword123!"
When the user sends a POST request to "/api/v1/auth/login" with matching credentials
Then the server shall respond with HTTP status code 200 OK
And the response body shall return "success: true" and the user profile
And the response headers shall include a valid "Set-Cookie" session header
And a new session document shall exist in the "sessions" collection linked to the user's ObjectId.
```

#### AC-005: Invalid Credentials Login (Failure)
```gherkin
Given a user exists with email "user@example.com" and password "ValidPassword123!"
When the user sends a POST request to "/api/v1/auth/login" with password "WrongPassword"
Then the server shall respond with HTTP status code 401 Unauthorized
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "INVALID_CREDENTIALS"      |
  | error.message      | "Invalid email or password"|
And no session document shall be created.
```

---

### UC-003: Search Trains

#### AC-006: Successful Train Search
```gherkin
Given active stations "Dhaka" (ID: "stn_dhaka") and "Chattogram" (ID: "stn_ctg") exist
And an active schedule exists for train "Suborno Express" on date "2026-12-15" from "stn_dhaka" to "stn_ctg"
And 20 seats are confirmed and 5 seats are under active hold on this schedule
When a user sends a GET request to "/api/v1/schedules/search?originId=stn_dhaka&destinationId=stn_ctg&date=2026-12-15"
Then the server shall respond with HTTP status code 200 OK within 300 ms (P95)
And the response body shall return a list containing the matching schedule where:
  | field                | expected |
  | trainName            | "Suborno Express" |
  | totalSeats           | 100               |
  | availableSeats       | 75                |
  | baseFare             | 450               |
```

#### AC-007: Same Origin and Destination (Boundary Failure)
```gherkin
Given active station "stn_dhaka" exists
When a user sends a GET request to "/api/v1/schedules/search?originId=stn_dhaka&destinationId=stn_dhaka&date=2026-12-15"
Then the server shall respond with HTTP status code 400 Bad Request
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "VALIDATION_ERROR"         |
  | error.message      | "Origin and destination stations must be different" |
```

#### AC-008: No Matching Schedules (Zero State)
```gherkin
Given no schedules exist between "stn_dhaka" and "stn_sylhet" on "2026-12-25"
When a user sends a GET request for that date and station pair
Then the server shall respond with HTTP status code 200 OK
And the response data array shall be empty "[]"
And the UI shall render the zero-state message: "No trains found for this route on the selected date".
```

---

### UC-005: View Seat Availability

#### AC-009: Full 100-Seat Grid Rendering with On-Demand Expiration
```gherkin
Given an active schedule "sch_001" exists with capacity 100
And seat 10 has status "BOOKED"
And seat 11 has status "HELD" with "expiresAt" set to 5 minutes in the future
And seat 12 has status "HELD" with "expiresAt" set to 2 minutes in the past
When a user sends a GET request to "/api/v1/schedules/sch_001/seats"
Then the server shall respond with HTTP status code 200 OK
And the response shall return exactly 100 seat objects (numbered 1 to 100)
And seat 10 shall have status "BOOKED"
And seat 11 shall have status "HELD"
And seat 12 shall have status "AVAILABLE" (due to on-demand expiration evaluation).
```

---

### UC-007: Hold Seats (Temporary 10-Minute Hold)

#### AC-010: Successful Temporary Seat Hold
```gherkin
Given an authenticated passenger with ID "usr_101"
And schedule "sch_001" has seat 42 in "AVAILABLE" status
When the passenger sends a POST request to "/api/v1/bookings" with:
  | field            | value                                              |
  | scheduleId       | "sch_001"                                          |
  | seats            | [{"seatNumber": 42, "passengerName": "Alice", "passengerAge": 28}] |
Then the server shall respond with HTTP status code 201 Created within 500 ms (P99)
And the response body shall return:
  | field            | expected                                           |
  | success          | true                                               |
  | data.booking.status | "PENDING"                                       |
  | data.booking.expiresAt | timestamp exactly 10 minutes (600 seconds) from now (+/- 2 seconds) |
And a document shall exist in "seat_reservations" with "seatNumber: 42", "tripId: sch_001", and "status: 'HELD'"
And the client UI shall start a visible 10:00 countdown timer.
```

#### AC-011: Concurrent Seat Hold Collision (Concurrency / Collision)
```gherkin
Given schedule "sch_001" has seat 50 in "AVAILABLE" status
And Passenger A and Passenger B submit simultaneous hold requests for seat 50 at the exact same millisecond
When both requests are executed concurrently in MongoDB
Then exactly ONE request shall succeed with HTTP status code 201 Created
And the other request shall fail with HTTP status code 409 Conflict
And the failing response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "SEAT_ALREADY_RESERVED"    |
  | error.message      | "One or more selected seats are no longer available" |
And "seat_reservations" shall contain exactly ONE record for seat 50 on schedule "sch_001"
And zero double-hold anomalies shall occur.
```

#### AC-012: Replacement of Expired Hold (Atomic Clean-and-Insert)
```gherkin
Given schedule "sch_001" has seat 15 with status "HELD" created by User X with "expiresAt" 1 minute in the past
When Passenger Y submits a hold request for seat 15 on "sch_001"
Then the server transaction shall atomically delete User X's expired hold
And insert Passenger Y's new hold with status "HELD" and new "expiresAt" (NOW + 10 mins)
And the server shall respond with HTTP status code 201 Created
And Passenger Y's booking shall be in "PENDING" status.
```

#### AC-013: Unauthenticated User Attempts Hold (Authorization)
```gherkin
Given a guest user without an active session cookie
When the user sends a POST request to "/api/v1/bookings" to hold seat 20
Then the server shall respond with HTTP status code 401 Unauthorized
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "UNAUTHORIZED"             |
And no reservation record shall be created.
```

---

### UC-008: Complete Simulated Payment

#### AC-014: Successful Payment Within Hold Window
```gherkin
Given a booking "bk_001" exists in "PENDING" status for user "usr_101"
And the hold "expiresAt" is 6 minutes in the future
And associated seat 42 has status "HELD"
When the user sends a POST request to "/api/v1/payments/simulate" with:
  | field            | value                      |
  | bookingId        | "bk_001"                   |
  | paymentMethod    | "SIMULATED_BKASH"          |
  | outcome          | "SUCCESS"                  |
Then the server shall respond with HTTP status code 200 OK
And inside an atomic MongoDB transaction:
  | entity             | state change               |
  | booking            | status transitions from "PENDING" to "CONFIRMED" |
  | seat_reservations  | status transitions from "HELD" to "BOOKED", expiresAt cleared |
  | payments           | new payment record created with status "SUCCESS" |
  | tickets            | new ticket record created with unique PNR string |
And the user is redirected to "/booking/confirmation/bk_001".
```

#### AC-015: Payment Attempt After Hold Expiration (48-Hour Refund Policy)
```gherkin
Given a booking "bk_002" exists in "PENDING" status for user "usr_101"
And the hold "expiresAt" is 30 seconds in the past
When the user sends a POST request to "/api/v1/payments/simulate" with outcome "SUCCESS"
Then the server shall detect that the hold has expired
And the server shall NOT confirm the booking (booking transitions to "EXPIRED")
And a payment record shall be saved with status "REFUND_PENDING"
And the server shall respond with HTTP status code 422 Unprocessable Entity
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "SEAT_UNAVAILABLE_REFUND_PENDING" |
  | error.message      | "Ticket is not available anymore. Your money will be refunded in 48 hours." |
And the frontend UI shall display the exact alert:
  "Ticket is not available anymore. Your money will be refunded in 48 hours."
And the frontend UI shall display a button labeled "Search Alternative Trains".
```

#### AC-016: Simulated Payment Provider Failure
```gherkin
Given an active booking "bk_003" in "PENDING" status with 5 minutes remaining
When the user sends a POST request to "/api/v1/payments/simulate" with outcome "FAIL"
Then the server shall record a payment attempt with status "FAILED"
And the server shall respond with HTTP status code 400 Bad Request
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "PAYMENT_DECLINED"         |
  | error.message      | "Payment simulation was declined" |
And the booking shall remain in "PENDING" status until its 10-minute hold window expires.
```

---

### UC-010 & UC-011: View Bookings & Tickets

#### AC-017: User Can Only View Own Bookings (Data Ownership)
```gherkin
Given authenticated passenger "usr_101"
And "usr_101" has 2 bookings in the database
And passenger "usr_202" has 5 bookings in the database
When "usr_101" sends a GET request to "/api/v1/bookings/my-bookings"
Then the server shall respond with HTTP status code 200 OK
And the returned list shall contain exactly 2 bookings
And all 2 returned bookings shall have "userId" equal to "usr_101"
And zero bookings belonging to "usr_202" shall be exposed.
```

#### AC-018: Viewing Confirmed E-Ticket
```gherkin
Given passenger "usr_101" has confirmed booking "bk_001" with ticket "tkt_001"
When "usr_101" sends a GET request to "/api/v1/tickets/tkt_001"
Then the server shall respond with HTTP status code 200 OK
And the response shall include:
  | field              | verification               |
  | pnr                | non-empty alphanumeric string (e.g. "BK-XXXXXX") |
  | trainName          | non-empty string           |
  | seats              | array of booked seat numbers |
  | totalPaid          | positive integer           |
  | qrCodeData         | valid verifiable string    |
```

#### AC-019: IDOR Attempt on Ticket Endpoint (Ownership Restriction)
```gherkin
Given passenger "usr_101" is authenticated
And ticket "tkt_999" belongs to user "usr_202"
When "usr_101" sends a GET request to "/api/v1/tickets/tkt_999"
Then the server shall respond with HTTP status code 404 Not Found (or 403 Forbidden)
And the response body shall NOT reveal passenger details of "usr_202".
```

---

### UC-012: Cancel Booking (MVP Boundary)

#### AC-020: Cancellation Request Rejected (Final Sales Policy)
```gherkin
Given passenger "usr_101" has a confirmed booking "bk_001"
When the user sends a POST request to "/api/v1/bookings/bk_001/cancel"
Then the server shall respond with HTTP status code 400 Bad Request
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "CANCELLATION_NOT_PERMITTED"|
  | error.message      | "Ticket purchases are final and non-refundable per MVP policy" |
And the booking status in the database shall remain "CONFIRMED".
```

---

## 3. Operator Acceptance Criteria

### UC-013 & UC-016: Manifest and Dashboard Authorization

#### AC-021: Operator Views Manifest for Assigned Schedule
```gherkin
Given an authenticated user with role "operator"
And an active schedule "sch_001" has 3 confirmed bookings with 5 total passengers
When the operator sends a GET request to "/api/v1/operator/schedules/sch_001/manifest"
Then the server shall respond with HTTP status code 200 OK
And the response body shall contain:
  | field                    | expected                 |
  | totalConfirmedPassengers | 5                        |
  | vacantSeats              | 95                       |
  | manifest                 | array of 5 passenger objects ordered by seatNumber ascending |
And each manifest passenger object shall include: "seatNumber", "passengerName", "passengerAge", "pnr", and "bookingStatus".
```

#### AC-022: Passenger Denied Access to Manifest (RBAC Enforcement)
```gherkin
Given an authenticated user with role "passenger"
When the user sends a GET request to "/api/v1/operator/schedules/sch_001/manifest"
Then the server shall respond with HTTP status code 403 Forbidden
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "FORBIDDEN"                |
  | error.message      | "Access denied: insufficient permissions" |
And no manifest data shall be returned.
```

---

### UC-017: Update Train Delay Information

#### AC-023: Successful Status and Delay Update
```gherkin
Given an authenticated user with role "operator"
And schedule "sch_001" has current status "SCHEDULED" and delay 0
When the operator sends a PATCH request to "/api/v1/operator/schedules/sch_001/status" with:
  | field         | value     |
  | status        | "DELAYED" |
  | delayMinutes  | 35        |
  | remarks       | "Signal failure at Akhaura" |
Then the server shall respond with HTTP status code 200 OK
And the schedule in MongoDB shall have:
  | field         | expected  |
  | status        | "DELAYED" |
  | delayMinutes  | 35        |
And an audit record shall exist in "audit_logs" recording the operator's ID, action "SCHEDULE_STATUS_UPDATE", and timestamp.
```

#### AC-024: Invalid Delay Value (Boundary Failure)
```gherkin
Given an authenticated operator
When the operator sends a PATCH request with "delayMinutes: -15"
Then the server shall respond with HTTP status code 400 Bad Request
And the response body shall indicate validation error for field "delayMinutes" (must be >= 0).
```

---

## 4. Admin Acceptance Criteria

### UC-018 & UC-019: Master Data Management

#### AC-025: Admin Creates New Station
```gherkin
Given an authenticated user with role "admin"
And no station exists with code "SYL"
When the admin sends a POST request to "/api/v1/admin/stations" with:
  | field       | value              |
  | name        | "Sylhet Junction"  |
  | code        | "SYL"              |
  | city        | "Sylhet"           |
  | division    | "Sylhet"           |
Then the server shall respond with HTTP status code 201 Created
And the new station document shall exist in MongoDB collection "stations".
```

#### AC-026: Duplicate Station Code (Conflict)
```gherkin
Given a station already exists with code "DA"
When an admin sends a POST request to "/api/v1/admin/stations" with code "DA"
Then the server shall respond with HTTP status code 409 Conflict
And the response body shall return "error.code: 'DUPLICATE_STATION_CODE'".
```

---

### UC-022: Manage Schedules

#### AC-027: Overlapping Train Schedule Conflict
```gherkin
Given Train "701" is already assigned to schedule "sch_A" operating from 07:00 UTC to 13:00 UTC on 2026-12-10
When an admin attempts to create schedule "sch_B" assigning Train "701" from 10:00 UTC to 16:00 UTC on 2026-12-10
Then the server shall detect an overlapping assignment for Train "701"
And the server shall respond with HTTP status code 409 Conflict
And the response body shall return "error.code: 'TRAIN_SCHEDULE_OVERLAP'".
```

---

### UC-025: Assign Roles

#### AC-028: Admin Promotes Passenger to Operator
```gherkin
Given an authenticated user with role "admin"
And a target user "usr_555" has role "passenger"
When the admin sends a PATCH request to "/api/v1/admin/users/usr_555/role" with:
  | field | value      |
  | role  | "operator" |
Then the server shall respond with HTTP status code 200 OK
And user "usr_555" in MongoDB shall have "role" updated to "operator"
And an audit log record shall be created with action "ROLE_ASSIGNMENT".
```

#### AC-029: Demoting Last Remaining Admin (Guardrail Boundary)
```gherkin
Given exactly one user exists in the system with role "admin" (Admin "usr_001")
When an admin attempts to update "usr_001" role to "passenger"
Then the server shall abort the update
And respond with HTTP status code 400 Bad Request
And the response body shall match:
  | field              | expected                   |
  | success            | false                      |
  | error.code         | "CANNOT_DEMOTE_LAST_ADMIN" |
  | error.message      | "System must retain at least one active administrator" |
And "usr_001" shall retain role "admin".
```

---

### UC-027: Monitor Payments & Refund Queue

#### AC-030: Admin Inspects Pending Refunds
```gherkin
Given 3 post-expiration payment attempts generated "REFUND_PENDING" records
When an admin sends a GET request to "/api/v1/admin/payments?status=REFUND_PENDING"
Then the server shall respond with HTTP status code 200 OK
And the returned list shall contain the 3 refund records with passenger email, booking reference, amount, and timestamp
And the admin can export or review the 48-hour SLA refund queue.
```
