# Project Engineering Standards & Architecture Rules

**Project:** Production Railway Ticket Booking System (`railway-express-tickets`)  
**Role:** Senior Software Architect  
**Document Status:** Approved & Enforced  
**Last Updated:** 2026-11-29  

---

## 0. MVP Scope & Domain Boundaries

### 0.1 In-Scope Capabilities
- **Train Search & Discovery:** Search trains by source station, destination station, and journey date. View schedules, departure/arrival times, fare per seat, and available seat counts.
- **Seat Booking Engine:** Visual seat selection grid (max 100 seats per train, numbered 1 to 100, uniform seating with no classes), atomic seat holds during payment, and booking confirmation upon payment.
- **Per-Person Ticket Volume:** No limit on tickets per person (a passenger may reserve any available number of seats).
- **Accounts & Authentication:** User registration, login, profile management, and session handling using Better Auth.
- **Payment Processing:** Integrated simulated/mock payment provider (instant success/failure simulation, test cards, zero external credential friction, deterministic Vitest/Playwright testing).
- **Route Topology:** Point-to-point direct routes only (Source Station to Destination Station, eliminating complex multi-segment seat inventory).
- **Role Provisioning:** Self-registration for passengers; operators and administrators are provisioned via database seed scripts or the admin dashboard.

### 0.2 Explicitly Out of Scope (Excluded from MVP)
- **No Cancellation:** Booked and paid tickets are final.
- **No Refunds:** No refund calculations, gateway reversals, or ledger credit adjustments.
- **No Waitlist:** No waitlisting or RAC (Reservation Against Cancellation); booking closes when 100 seats are filled.
- **No Seat Classes:** Uniform single-tier seating across all trains (no AC/Sleeper tiers).
- **No Complex / Dynamic Pricing:** Fixed route-based fare per seat.

### 0.3 User Roles (Strictly 3 Roles)
1. **`passenger`:** Search schedules, select seats, make payments, and view personal bookings/receipts.
2. **`operator`:** Manage train schedules, view train occupancy, inspect passenger manifests, and update operational train status.
3. **`admin`:** Global configuration, station management, train management, and user/operator account oversight.

---

## 1. Full-Stack Architecture

### 1.1 Architectural Model & Core Separation
The system is built as a strictly decoupled client-server architecture:
- **Frontend Application (`apps/web`):** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui.
  - Dedicated strictly to presentation, user interaction, client-side form feedback, and server-rendered views.
  - Contains **zero business logic** (e.g., fare calculations, seat allocation rules, hold timeouts, or authorization logic).
  - Never accesses the database or Prisma directly.
- **Backend Application (`apps/api`):** Node.js, Express.js, TypeScript.
  - The authoritative custodian of all domain business logic, state machines, seat locking, and data persistence.
  - Exposes documented, stateless REST API endpoints.
  - Manages database transactions, Better Auth server-side authentication, and role authorization.
- **Shared Contracts (`packages/shared`):** Pure TypeScript package.
  - Houses shared Zod validation schemas, domain types, and API response contracts.
  - Free of any framework-specific runtime dependencies (no React or Express dependencies).
- **Data Tier:** MongoDB managed via Prisma ORM (`provider = "mongodb"`), utilizing composite unique indexes and normalized collections for transactional seat reservation integrity.
- **Deployment Strategy:** Decoupled deployment—Frontend (`apps/web`) deployed to Vercel; Backend API (`apps/api`) deployed as a persistent container process (Railway / Render / Docker).

```
┌────────────────────────────────────────────────────────┐
│               Frontend: Next.js + shadcn/ui             │
│        (App Router, Server Components, Client UI)       │
│                  [Hosted on Vercel]                     │
└───────────────────────────┬────────────────────────────┘
                            │ HTTPS / REST (JSON)
                            │ + Shared DTOs & Zod Contracts
┌───────────────────────────▼────────────────────────────┐
│               Backend: Express + Node.js                │
│             [Hosted on Container Platform]             │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Middlewares (Auth, RBAC, Rate Limit, Zod)          │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ Controllers (HTTP mapping & status codes)          │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ Services (Core business rules, seat locking)       │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ Data Access Layer (Prisma Client & Queries)        │ │
│ └────────────────────────────────────────────────────┘ │
└───────────────────────────┬────────────────────────────┘
                            │ Prisma Engine (TCP / Replica Set)
┌───────────────────────────▼────────────────────────────┐
│                   MongoDB Database                     │
│   (Unique Indexes: UNIQUE(tripId, seatNumber))         │
└────────────────────────────────────────────────────────┘
```

### 1.2 Core Architectural Principles
1. **Business Logic Exclusively on the Backend:** The backend is the single source of truth for seat availability, price computation, hold lifecycles, and role permissions. The frontend acts purely as a presentation consumer.
2. **ACID Guarantees & Concurrency Control:**
   - Seat reservation **must** use database-level transactional locks (`prisma.$transaction`) and composite unique constraints (`schedule_id` + `seat_number`) to prevent double-booking under concurrent booking attempts.
   - Seat holds use a deterministic 10-minute expiration window (`expires_at`).
3. **Stateless API Backend:** Express server instances are stateless; all state is persisted in PostgreSQL, enabling horizontal autoscaling behind reverse proxies.
4. **Idempotency by Design:** All mutating requests (reservations, payments) enforce an `Idempotency-Key` header to safely handle network retries without duplicate bookings or charges.

---

## 2. Monorepo Conventions

### 2.1 Workspace Structure
The project uses standard **npm workspaces** (Node v24+ / npm v11+):
- **Root `package.json`:** Defines workspace roots (`apps/*`, `packages/*`) and project-wide dev scripts (e.g., `npm run lint`, `npm run test`, `npm run build`).
- **Dependency Isolation:**
  - Workspace-specific dependencies must be declared in each package's own `package.json`.
  - Only root development tooling (Prettier, global linters) resides in the root `package.json`.
- **Inter-Package References:**
  - `apps/web` and `apps/api` reference `packages/shared` via workspace linking: `"@railway/shared": "*"` (or `"workspace:*"`).
  - `packages/shared` must never depend on `apps/web` or `apps/api`.
  - `apps/web` must never depend on `apps/api`.

---

## 3. Folder Structure

```
railway-express-tickets/
├── package.json                 # Monorepo root workspace configuration
├── tsconfig.base.json           # Shared strict TypeScript configuration
├── PROJECT_RULES.md             # Authoritative engineering standards
│
├── apps/
│   ├── web/                     # Frontend Next.js Application
│   │   ├── src/
│   │   │   ├── app/             # App Router pages, layouts, route handlers
│   │   │   ├── components/      # UI components
│   │   │   │   ├── ui/          # Primitive shadcn/ui components
│   │   │   │   └── features/    # Domain-specific components (seat map, search card)
│   │   │   ├── hooks/           # Custom React hooks
│   │   │   ├── lib/             # API client, utilities, and formatters
│   │   │   └── styles/          # Tailwind configuration and global CSS
│   │   ├── tests/               # Frontend Vitest specs & Playwright E2E tests
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── api/                     # Backend Express.js Application
│       ├── prisma/
│       │   ├── schema.prisma    # Database schema definition
│       │   └── migrations/      # Version-controlled SQL migrations
│       ├── src/
│       │   ├── config/          # Environment variables & constants
│       │   ├── controllers/     # Route handlers (HTTP request/response mapping)
│       │   ├── middlewares/     # Auth, RBAC, error handling, rate limiting
│       │   ├── routes/          # Express route definitions
│       │   ├── services/        # Domain business logic & transaction management
│       │   ├── utils/           # Structured logger, response formatters
│       │   └── app.ts           # Express application setup
│       ├── tests/               # Backend Vitest unit & integration tests
│       ├── package.json
│       └── tsconfig.json
│
└── packages/
    └── shared/                  # Shared Contracts & Schemas
        ├── src/
        │   ├── schemas/         # Zod validation schemas
        │   ├── types/           # Shared domain models & API response interfaces
        │   └── index.ts         # Public package exports
        ├── package.json
        └── tsconfig.json
```

---

## 4. Coding Standards

### 4.1 General Coding Rules
- **Single Responsibility Principle (SRP):** Each function, module, and class must have one, and only one, reason to change.
- **Fail Fast:** Validate preconditions and input payloads at the very entry boundary.
- **Immutability First:** Prefer `const` over `let`. `var` is strictly prohibited. Avoid in-place mutation of arrays or objects.
- **Clean Code Hygiene:**
  - Remove all dead code, unused imports, and debug logs (`console.log`) before commit.
  - Production code uses a structured logger (e.g., Pino) with log levels (`debug`, `info`, `warn`, `error`).
  - No commented-out blocks of code are allowed in version control.

### 4.2 Formatting & Linting
- **Prettier:** 2 spaces indentation, double quotes in JSX, single quotes in TypeScript, trailing commas in multiline constructs, 100-character line width.
- **ESLint:** Strict rule sets (`@typescript-eslint/recommended-type-checked`). Zero lint warnings permitted on production builds.
- **Import Ordering:**
  1. Node.js built-ins (`node:path`, `node:crypto`)
  2. External dependencies (`express`, `react`, `zod`)
  3. Workspace packages (`@railway/shared`)
  4. Internal path-aliased modules (`@/services`, `@/components`)
  5. Relative imports (`./types`, `../utils`)

### 4.3 Naming Conventions

| Category | Convention | Examples |
| :--- | :--- | :--- |
| **Directories** | `kebab-case` | `seat-selection`, `train-schedules` |
| **React Components** | `PascalCase` | `SeatGrid.tsx`, `BookingSummary.tsx` |
| **React Hooks** | `camelCase` with `use` prefix | `useSeatHold.ts`, `useTrainSearch.ts` |
| **Service Modules** | `kebab-case` with `.service.ts` | `booking.service.ts`, `train.service.ts` |
| **Controller Modules** | `kebab-case` with `.controller.ts` | `booking.controller.ts`, `auth.controller.ts` |
| **Route Modules** | `kebab-case` with `.routes.ts` | `booking.routes.ts`, `train.routes.ts` |
| **Zod Schemas** | `camelCase` with `Schema` suffix | `createBookingSchema`, `searchQuerySchema` |
| **TypeScript Types** | `PascalCase` | `BookingRecord`, `TrainSchedule`, `UserSession` |
| **Database Tables (SQL)** | `snake_case` (plural) | `trains`, `stations`, `bookings` |
| **Database Columns (SQL)**| `snake_case` | `seat_number`, `departure_time`, `created_at` |
| **Prisma Models** | `PascalCase` (mapped via `@@map`) | `model TrainSchedule { ... @@map("train_schedules") }` |
| **Environment Variables** | `UPPER_SNAKE_CASE` | `DATABASE_URL`, `BETTER_AUTH_SECRET`, `PORT` |
| **REST API Routes** | `kebab-case`, plural resources | `/api/v1/schedules`, `/api/v1/bookings` |

---

## 5. TypeScript Conventions

### 5.1 Strict Compiler Settings
All workspaces must inherit and enforce strict compiler settings from `tsconfig.base.json`:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### 5.2 Type Rules
- **No `any`:** `any` is strictly prohibited. Unknown inputs must be typed as `unknown` and parsed through Zod schemas.
- **Single Source of Truth:** Types for validated data must be inferred directly from Zod schemas using `z.infer<typeof schema>`. Never duplicate type definitions manually.
- **Explicit Return Types:** Exported functions, service methods, and controller handlers must declare explicit return types.
- **Shared Contracts:** Both frontend API client and backend controller routes must import their request/response DTOs directly from `@railway/shared`.

---

## 6. API Standards

### 6.1 REST Resource Design
- **Base URI:** `/api/v1`
- **Resource Naming:** Plural nouns in `kebab-case` (e.g., `/api/v1/trains`, `/api/v1/schedules`, `/api/v1/bookings`).
- **HTTP Methods:**
  - `GET`: Retrieve data (idempotent, no side effects).
  - `POST`: Create resource or execute transactional action.
  - `PUT` / `PATCH`: Update resource.
  - `DELETE`: Remove resource.

### 6.2 Standard Response Envelopes
Every API response must follow a consistent JSON envelope:

**Success Response:**
```typescript
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
```

**Error Response:**
```typescript
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;           // Machine-readable uppercase slug (e.g. SEAT_ALREADY_HELD)
    message: string;        // Human-readable message safe for client display
    details?: unknown;      // Zod validation errors, field issues
    timestamp: string;      // ISO-8601 UTC string
    traceId?: string;       // Correlation trace ID
  };
}
```

### 6.3 HTTP Status Codes
- `200 OK`: Request succeeded.
- `201 Created`: Resource successfully created.
- `400 Bad Request`: Input validation failed (Zod schema violations).
- `401 Unauthorized`: Authentication required or invalid session.
- `403 Forbidden`: Authenticated user lacks required role.
- `404 Not Found`: Resource does not exist.
- `409 Conflict`: Seat reservation conflict (seat already held or booked).
- `500 Internal Server Error`: Unhandled server exception.

---

## 7. Database Standards

### 7.1 MongoDB & Prisma Conventions
- **MongoDB** is the authoritative store for all document persistence (configured via `DATABASE_URL="mongodb://..."` in `.env`).
- **Prisma Integration:** Configured with `provider = "mongodb"`. All primary keys use `@id @default(auto()) @map("_id") @db.ObjectId`.
- **Collection Naming:** Collections use `snake_case` in MongoDB, mapped to `PascalCase` models and `camelCase` fields in Prisma via `@@map` and `@map`.
- **Timestamps:** Every collection must include `createdAt` and `updatedAt` with `DateTime` in UTC.
- **Schema & Index Synchronization:** Managed via `prisma db push` to synchronize indexes and model validations without destructive data loss.

### 7.2 Concurrency & Inventory Integrity
- **100 Seats Per Train:** Seats are numbered 1 through 100 for each train schedule.
- **Composite Unique Index:** A database-level unique index `@@unique([tripId, seatNumber])` on the `seat_reservations` collection prevents double-booking. Any competing insert triggers MongoDB error `11000` (Prisma error `P2002`), which is mapped to HTTP `409 Conflict`.
- **Seat Hold Expiration:** A temporary seat hold is recorded with an expiration timestamp (`expiresAt`, 10 minutes). Unpaid holds are considered expired dynamically in queries (`WHERE status = 'HELD' AND expiresAt > NOW()`).

---

## 8. Security Requirements

### 8.1 Authentication & Sessions
- **Better Auth:** Manages authentication lifecycles (passwords, sessions).
- **Session Security:** Sessions must use secure, HTTP-only, `SameSite=Strict` cookies. Never store auth tokens in `localStorage`.

### 8.2 Role-Based Access Control (RBAC)
- Define strictly 3 roles: `passenger`, `operator`, `admin`.
- Every authenticated route must pass through an authorization guard enforcing role permissions:
  - `passenger`: View schedules, view seat layouts, hold seats, pay, view own bookings.
  - `operator`: Manage schedules and view passenger manifests for assigned trains.
  - `admin`: Platform-wide administration (stations, trains, user accounts).

### 8.3 Rate Limiting & Input Sanitization
- Express applies rate-limiting middleware to authentication and booking endpoints.
- All request payloads (body, query, params) are parsed through Zod before reaching controllers.
- No raw SQL concatenation. All queries use Prisma parameterized statements.
- Express applies `helmet` for CSP, HSTS, and frame protection. CORS strictly whitelists the frontend domain.

---

## 9. Testing Requirements

### 9.1 Test Frameworks & Scope
- **Vitest:** Fast, ESM-native unit and integration tests for backend services, controllers, and frontend hooks/components.
- **Playwright:** Cross-browser end-to-end tests covering complete user journeys.

### 9.2 Critical Path Coverage (100% Path Coverage Required)
1. **Concurrent Seat Reservation Race Condition:** Two simultaneous requests for the same seat schedule must result in exactly one `201 Created` and one `409 Conflict`.
2. **Hold Expiration:** Unpaid holds older than 10 minutes must not block subsequent reservations.
3. **Seat Capacity Enforcement:** Strict enforcement of max 100 seats per train schedule with zero overbooking.
4. **Payment & Booking Confirmation:** Atomic transition from `PENDING` to `CONFIRMED` upon payment verification with no orphan reservations.

---

## 10. Documentation Rules

1. **Accuracy Over Volume:** Keep documentation lean, up to date, and directly applicable. Avoid superfluous documentation that drifts from code.
2. **Synchronized Documentation:** Whenever an architectural decision, database model, or API response contract changes, update `PROJECT_RULES.md` in the same turn.
3. **Document Why, Not What:** Code comments and documentation must explain *why* a technical decision or constraint exists (e.g., locking strategy, race condition handling), not repeat what the code does.
4. **Environment Variables:** Maintain an updated `.env.example` in both `apps/api` and `apps/web` documenting every required variable with safe dummy values.

---

## 11. AI Agent Working Guidelines

All AI agents operating in this repository must strictly adhere to the following guardrails:

1. **Never invent business rules:**
   - Adhere strictly to user-specified requirements and established domain boundaries.
   - When requirements are unspecified or ambiguous, ask for clarification before writing code.
2. **Never change approved architecture without approval:**
   - Do not switch architectural patterns, frameworks, or database choices without presenting an explicit RFC and obtaining user approval.
3. **Avoid unnecessary dependencies:**
   - Always evaluate whether standard Node.js/Web APIs or already installed dependencies suffice before adding new packages.
4. **Inspect existing files before modifying them:**
   - Always read and inspect existing files to understand current context before proposing or making edits.
5. **Plan before implementing significant changes:**
   - Always present a detailed, step-by-step implementation plan and risk assessment, and await user approval before writing implementation code.
6. **Do not write application code prematurely:**
   - Do not initialize or implement application feature code until the architectural baseline and phase plan are explicitly approved by the user.
7. **Proactive Critical Inquiries:**
   - After completing requirements analysis, architecture specifications, or reaching a phase milestone, proactively identify and ask critical architectural, domain, or environment questions before advancing to the next step.
