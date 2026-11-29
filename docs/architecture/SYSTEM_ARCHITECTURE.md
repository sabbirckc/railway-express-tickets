# Full-Stack System Architecture Specification

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Architecture Pattern:** Modular Monolith in an npm Workspaces Monorepo  
**Author:** Senior Software Architect  
**Status:** Approved Architectural Baseline  
**Date:** 2026-11-29  

---

## 1. High-Level Architecture Overview

The system is structured as a **Modular Monolith** housed within a standardized **npm monorepo**. This approach provides strict boundary separation between client presentation, domain modules, and shared contracts while avoiding the operational, networking, and deployment overhead of distributed microservices.

```mermaid
flowchart TD
    subgraph ClientTier["Client Tier (apps/web)"]
        UI["Next.js App Router (React, Tailwind CSS, shadcn/ui)"]
        ClientState["Client State & React Hook Form"]
        APIClient["Typed Fetch Client"]
    end

    subgraph SharedContracts["Shared Contract Layer (packages/shared)"]
        ZodSchemas["Zod Validation Schemas"]
        DTOs["Inferred TypeScript DTOs"]
        ApiContracts["API Response Envelopes"]
    end

    subgraph APITier["Modular Monolith Backend (apps/api)"]
        Gateway["Express HTTP Pipeline (Helmet, CORS, Rate Limit)"]
        AuthMiddleware["Auth & RBAC Middleware (Better Auth)"]
        
        subgraph DomainModules["Backend Domain Modules"]
            AuthMod["Identity & Accounts Module"]
            TrainMod["Stations & Trains Master Module"]
            ScheduleMod["Schedule & Search Module"]
            BookingMod["Booking & Seat Hold Concurrency Engine"]
            PaymentMod["Payment Processing Module"]
            ManifestMod["Operator & Manifest Module"]
        end
        
        DataAccess["Data Access Layer (Prisma Client)"]
        CentralError["Centralized Error Handler Middleware"]
    end

    subgraph DataTier["Data Persistence Tier"]
        MongoDB[(MongoDB Database)]
    end

    UI --> APIClient
    APIClient -.->|HTTP REST + JSON| Gateway
    APIClient --- DTOs
    Gateway --- ZodSchemas
    Gateway --> AuthMiddleware
    AuthMiddleware --> DomainModules
    DomainModules --> DataAccess
    DataAccess -->|TCP Connection Pool / Replica Set| MongoDB
    CentralError -.-> Gateway
```

---

## 2. Monorepo Structure & Tier Boundaries

The codebase is organized into isolated workspaces defined in the root `package.json`:

```
railway-express-tickets/
├── package.json                 # Monorepo root (npm workspaces: "apps/*", "packages/*")
├── tsconfig.base.json           # Shared strict TypeScript base configuration
├── docs/                        # Specifications, PRD, and ADR records
├── packages/
│   └── shared/                  # @railway/shared: Zod schemas, types, DTO contracts
└── apps/
    ├── web/                     # Frontend Next.js application
    └── api/                     # Backend Express.js modular monolith
```

### 2.1 Boundary Enforcement Rules
1. **Frontend Isolation:** `apps/web` must **never** import Prisma Client, database connection strings, or backend internal files directly. All communication is over HTTPS REST APIs.
2. **Backend Domain Isolation:** Business logic (seat allocation, fare calculation, state transitions) resides exclusively in `apps/api/src/services`.
3. **Pure Shared Contracts:** `packages/shared` contains pure TypeScript. It has zero runtime dependencies on React, Next.js, or Express.
4. **Dependency Graph Direction:**
   - `apps/web` $\rightarrow$ `packages/shared`
   - `apps/api` $\rightarrow$ `packages/shared`
   - `packages/shared` $\rightarrow$ $\emptyset$ (No inward dependencies)

---

## 3. Modular Monolith Application Modules (Backend)

The backend (`apps/api`) is structured into decoupled, cohesive domain modules:

```mermaid
classDiagram
    class AuthModule {
        +registerPassenger()
        +loginUser()
        +validateSession()
        +requireRole(roles)
    }
    class MasterDataModule {
        +getStations()
        +getTrains()
        +createStation()
    }
    class ScheduleSearchModule {
        +searchSchedules(origin, dest, date)
        +getScheduleSeats(scheduleId)
    }
    class BookingEngineModule {
        +createSeatHold(scheduleId, seatNumbers, userId)
        +releaseExpiredHolds()
        +getBookingById(bookingId)
    }
    class PaymentModule {
        +processCheckout(bookingId, paymentMethod)
        +confirmBooking(bookingId, txnRef)
    }
    class OperatorManifestModule {
        +getPassengerManifest(scheduleId)
        +updateTrainStatus(scheduleId, status)
    }

    BookingEngineModule ..> MasterDataModule : References Trains/Schedules
    BookingEngineModule ..> AuthModule : Binds to User
    PaymentModule ..> BookingEngineModule : Transitions Hold to Confirmed
    OperatorManifestModule ..> BookingEngineModule : Reads Confirmed Seats
    ScheduleSearchModule ..> BookingEngineModule : Queries Occupied Seats
```

### 3.1 Module Responsibilities
- **`AuthModule`:** User registration, Better Auth credential management, session issuance, and RBAC authorization guards (`passenger`, `operator`, `admin`).
- **`MasterDataModule`:** Station registry, train profiles (fixed 100-seat layout), and station network mappings.
- **`ScheduleSearchModule`:** Point-to-point schedule queries, departure/arrival calculation, and real-time seat availability aggregation.
- **`BookingEngineModule`:** Concurrency engine, atomic seat holds, 10-minute hold window enforcement, and collision prevention.
- **`PaymentModule`:** Order checkout, payment execution via simulated provider, atomic transition to `CONFIRMED`, and PNR generation.
- **`OperatorManifestModule`:** Operational train manifests, passenger lists, and train delay status updates.

---

## 4. End-to-End Data Flow & Booking Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Passenger as Passenger (Web UI)
    participant API as Express API (/api/v1)
    participant BookingService as Booking & Hold Service
    participant DB as PostgreSQL (Prisma)
    participant PaymentService as Payment Service

    Passenger->>API: GET /api/v1/schedules/search?from=DA&to=CTG&date=2026-12-05
    API->>DB: Query Schedules + Aggregate Available Seats
    DB-->>API: Available Schedules
    API-->>Passenger: 200 OK (Schedule List with seat counts)

    Passenger->>API: GET /api/v1/schedules/:id/seats
    API->>DB: Query Confirmed Bookings + Active Holds (<10m old)
    DB-->>API: Seat Status Matrix (1..100)
    API-->>Passenger: 200 OK (Seats: AVAILABLE, HELD, BOOKED)

    Passenger->>API: POST /api/v1/bookings (seatNumbers: [14, 15], passengerDetails)
    API->>BookingService: createSeatHold()
    Note over BookingService,DB: prisma.$transaction + UNIQUE(schedule_id, seat_number)
    BookingService->>DB: Check active holds & Insert PENDING booking (expires_at = NOW() + 10m)
    alt Seat Collision / Already Held
        DB-->>BookingService: Unique Constraint Violation (P2002)
        BookingService-->>API: ConflictError (409)
        API-->>Passenger: 409 Conflict ("Seat #14 already held by another passenger")
    else Lock Acquired
        DB-->>BookingService: Booking Record Created
        BookingService-->>API: Booking DTO (Status: PENDING, expiresAt)
        API-->>Passenger: 201 Created (10-minute hold active)
    end

    Passenger->>API: POST /api/v1/payments/checkout (bookingId, testCardDetails)
    API->>PaymentService: processPayment()
    Note over PaymentService,DB: Verify expires_at > NOW() inside transaction
    alt Hold Expired (>10 minutes)
        PaymentService-->>API: UnprocessableEntityError (422)
        API-->>Passenger: 422 Error ("Hold expired. Seats released.")
    else Payment Succeeded
        PaymentService->>DB: Update Booking to CONFIRMED + Generate PNR + Record Payment
        DB-->>PaymentService: Confirmed
        PaymentService-->>API: Ticket DTO (PNR, Seats, Receipt)
        API-->>Passenger: 200 OK (Ticket Issued)
    end
```

---

## 5. Concurrency Control & Database Locking Architecture

Railway ticket booking faces extreme traffic contention when high-demand trains are released. Preventing double-booking while ensuring sub-second response times requires a strict multi-layer concurrency strategy:

```mermaid
flowchart TD
    Req1["User A: Hold Seat #42"]
    Req2["User B: Hold Seat #42"]
    
    subgraph AppServer["Express Application Instance"]
        Router["Route Handler"]
    end
    
    subgraph MongoEngine["MongoDB Engine"]
        Insert1["Insert 1 (User A)"]
        Insert2["Insert 2 (User B)"]
        UniqueIndex{"Unique Index Check:<br/>@@unique([tripId, seatNumber])"}
        Collection[(seat_reservations Collection)]
    end
    
    Req1 --> Router
    Req2 --> Router
    Router --> Insert1
    Router --> Insert2
    
    Insert1 --> UniqueIndex
    Insert2 --> UniqueIndex
    
    UniqueIndex -->|Succeeds: Document Inserted| Collection
    UniqueIndex -->|Fails: Error 11000 / P2002| Reject["Reject Insert 2 & Return 409 Conflict"]
```

### 5.1 Concurrency Implementation Rules
1. **Database-Level Unique Index:** A composite unique index in MongoDB on `seat_reservations`:
   ```prisma
   @@unique([tripId, seatNumber])
   ```
2. **Atomic Collision Handling:** When two concurrent requests attempt to reserve the same `(tripId, seatNumber)`, MongoDB rejects the second insert with a duplicate key error (`E11000`, mapped to Prisma error `P2002`). The service catches this and immediately returns HTTP `409 Conflict`.
3. **On-Demand Expiration Reconciliation:**
   - Rather than relying on a fragile external cron daemon, queries for seat status evaluate expiration dynamically:
     $$\text{Seat is HELD} \iff \text{status} = \text{'PENDING'} \land \text{expiresAt} > \text{NOW()}$$
   - Any booking record where `expiresAt \le \text{NOW()}` and `status = 'PENDING'` is automatically treated as expired and ignored by availability checks.

---

## 6. Authentication & RBAC Architecture

Authentication is powered by **Better Auth**, configured for stateless session tokens stored in secure cookies:

```mermaid
flowchart LR
    Client["Browser / Client"]
    Cookie["HTTP-Only Cookie (Session Token)"]
    AuthGuard["Express Auth Middleware"]
    RoleGuard["RBAC Role Guard"]
    RouteHandler["Controller Action"]

    Client -->|Sends Cookie| AuthGuard
    AuthGuard -->|Verify Token against DB| RoleGuard
    RoleGuard -->|Check Role: passenger, operator, admin| RouteHandler
    RoleGuard -.->|Forbidden| Error403["403 Forbidden"]
    AuthGuard -.->|Invalid/Missing| Error401["401 Unauthorized"]
```

### 6.1 Role-Based Access Control Matrix
| Resource / Action | Public / Guest | `passenger` | `operator` | `admin` |
| :--- | :---: | :---: | :---: | :---: |
| Search Train Schedules | Yes | Yes | Yes | Yes |
| View Seat Map Matrix | Yes | Yes | Yes | Yes |
| Hold Seats & Checkout | No | Yes | No | Yes |
| View Own Ticket History | No | Yes | No | Yes |
| View Train Manifest | No | No | Yes | Yes |
| Update Train Delays | No | No | Yes | Yes |
| Master Data (Stations/Trains) | No | No | No | Yes |
| Manage User Roles | No | No | No | Yes |

---

## 7. Logging, Observability, and Error Handling

### 7.1 Unified API Error Response Envelope
Every operational and system error conforms strictly to the standard contract declared in `@railway/shared`:

```typescript
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;           // Machine-readable uppercase error slug
    message: string;        // Human-readable message safe for client display
    details?: unknown;      // Zod validation errors, field violation lists
    timestamp: string;      // ISO-8601 UTC string
    traceId?: string;       // Unique request correlation identifier
  };
}
```

### 7.2 Centralized Error Pipeline
```
[Route / Controller] ──► throws AppError (or unexpected Exception)
                               │
                               ▼
               [Central Error Handling Middleware]
                               │
              ┌────────────────┴────────────────┐
              │                                 │
     Is AppError (Operational)          Unexpected Exception
              │                                 │
              ▼                                 ▼
   Format with status code & slug     Log full error stack with traceId
   Return sanitized JSON response      Return 500 INTERNAL_SERVER_ERROR
```

---

## 8. Deployment & Infrastructure Architecture

The deployment architecture uses a decoupled deployment model:
- **Frontend (`apps/web`):** Hosted on **Vercel** with global edge CDN distribution and Next.js SSR.
- **Backend API (`apps/api`):** Hosted as a persistent Node.js container process (Render / Railway / Docker / AWS ECS).
- **Database:** Managed **MongoDB** instance (Atlas or local instance).

```mermaid
flowchart TD
    Internet((Public Internet))
    
    subgraph VercelEdge["Vercel Edge Platform"]
        NextServer["Frontend: Next.js SSR (tickets.domain.com)"]
    end

    subgraph ContainerHosting["Container Platform (Railway / Render)"]
        APIServer["Backend: Express.js API (api.domain.com)"]
    end

    subgraph DatabaseTier["Managed Database Tier"]
        MongoDB[(MongoDB Database)]
    end

    Internet -->|Web Requests| NextServer
    Internet -->|API / REST Requests| APIServer
    NextServer -.->|SSR Server Fetching| APIServer
    APIServer -->|Prisma Connection / Replica Set| MongoDB
```

---

*This specification establishes the authoritative structural blueprint for the Railway Express Tickets application. All code artifacts must strictly comply with these module boundaries and data flow contracts.*
