# Project Timeline & Execution Schedule

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Agile Project Planning & Timeline Governance  
**Author:** Senior Agile Project Manager & Technical Delivery Manager  
**Status:** Approved Schedule Baseline (Stage 4.2)  
**Date:** 2026-11-30  

---

## 1. Timeline Structure & Estimation Notice

The execution schedule spans **12 calendar weeks (6 two-week sprints)**.

> [!IMPORTANT]
> **Provisional Schedule Disclaimer:** Calendar dates are expressed relative to project kickoff (Week 1 through Week 12). Exact calendar dates will be locked upon formal project kickoff and team staffing approval. Estimated durations are distinct from committed delivery milestones.

---

## 2. Master Sprint Timeline & Milestone Alignment

| Period | Sprint / Phase | Focus / Objectives | Key Milestones | Critical Deliverables |
| :---: | :---: | :--- | :---: | :--- |
| **Day 0** | Pre-Sprint | Requirements, PRD, ADRs & Architecture | **M1** (Done) | Architectural design documents approved |
| **W1 – W2** | **Sprint 1** | Monorepo Setup, Prisma MongoDB & Shared Contracts | **M2** (W2) | Root workspaces, Prisma schema, `@railway/shared` |
| **W3 – W4** | **Sprint 2** | Better Auth, RBAC & Railway Master Catalogs | **M3** (W4) | Auth endpoints, cookies, stations & trains CRUD |
| **W5 – W6** | **Sprint 3** | Routes, Schedules, Train Search & Operator Delays | **M4** (W6) | Route/schedule admin, search API, delay console |
| **W7 – W8** | **Sprint 4** | Visual Seat Map, 10-Min Hold Engine & Clean-and-Insert | **M5** (W8) | 20x5 seat canvas, transactional hold, countdown timer |
| **W9 – W10** | **Sprint 5** | Simulated Payments, E-Ticketing & Role Dashboards | **M6**, **M7** (W10) | Payment gateway, PNR/ticket, 48h refund SLA, dashboards |
| **W11 – W12** | **Sprint 6** | Concurrency Stress Test, E2E Automation & Production Deploy | **M8**, **M9** (W12) | 50+ concurrent test, Playwright E2E, Docker, release |

---

## 3. Visual Timeline & Workflow Sequence

```mermaid
flowchart LR
    classDef pre fill:#eceff1,stroke:#607d8b,stroke-width:2px;
    classDef s1 fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef s2 fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef s3 fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef s4 fill:#fbe9e7,stroke:#d84315,stroke-width:2px;
    classDef s5 fill:#ede7f6,stroke:#512da8,stroke-width:2px;
    classDef s6 fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;
    classDef ms fill:#ffd54f,stroke:#ff8f00,stroke-width:2px;

    %% Pre-Kickoff
    subgraph PreKickoff["Pre-Kickoff"]
        M1["M1: Architecture Approved"]:::ms
    end

    %% Sprint 1
    subgraph Sprint1["Sprint 1 (Weeks 1-2)"]
        S1_Work["Monorepo Workspaces<br/>Prisma MongoDB Setup<br/>@railway/shared Package<br/>Unit Testing Baseline"]:::s1
        M2["M2: Backend Foundation"]:::ms
        S1_Work --> M2
    end

    %% Sprint 2
    subgraph Sprint2["Sprint 2 (Weeks 3-4)"]
        S2_Work["Better Auth & Cookies<br/>RBAC Middleware<br/>Station & Train Catalogs<br/>Next.js Auth Pages"]:::s2
        M3["M3: Auth & Master Data"]:::ms
        S2_Work --> M3
    end

    %% Sprint 3
    subgraph Sprint3["Sprint 3 (Weeks 5-6)"]
        S3_Work["Point-to-Point Routes<br/>Train Schedules CRUD<br/>Train Search Engine<br/>Operator Delay Console"]:::s3
        M4["M4: Search & Schedules"]:::ms
        S3_Work --> M4
    end

    %% Sprint 4
    subgraph Sprint4["Sprint 4 (Weeks 7-8)"]
        S4_Work["20x5 Visual Seat Map<br/>Atomic 10-Min Hold Engine<br/>ADR-008 Clean-and-Insert<br/>Checkout Countdown Timer"]:::s4
        M5["M5: Concurrency Engine"]:::ms
        S4_Work --> M5
    end

    %% Sprint 5
    subgraph Sprint5["Sprint 5 (Weeks 9-10)"]
        S5_Work["Simulated Payment Gateway<br/>Atomic Confirmation<br/>48-Hour Refund SLA Queue<br/>PNR Locator & E-Ticket<br/>Passenger/Operator Portals"]:::s5
        M6["M6: Payments & Tickets"]:::ms
        M7["M7: Role Dashboards"]:::ms
        S5_Work --> M6 --> M7
    end

    %% Sprint 6
    subgraph Sprint6["Sprint 6 (Weeks 11-12)"]
        S6_Work["50+ Concurrency Stress Test<br/>Playwright E2E Test Suite<br/>Docker Multi-Stage Build<br/>Security Hardening (Helmet/CORS)<br/>Production Dry-Run"]:::s6
        M8["M8: Quality & Security"]:::ms
        M9["M9: Production Release"]:::ms
        S6_Work --> M8 --> M9
    end

    %% Flow connections
    M1 --> Sprint1
    M2 --> Sprint2
    M3 --> Sprint3
    M4 --> Sprint4
    M5 --> Sprint5
    M7 --> Sprint6
```

---

## 4. Key Phase Breakdown & Milestones

### Phase 1: Inception & Foundation (Weeks 1 – 2)
- **Primary Deliverables:** Monorepo scaffolding, Prisma client with MongoDB Atlas, `@railway/shared` contracts, baseline unit test framework.
- **Milestone Checkpoint:** `M2` (Backend Foundation Ready).
- **Gatekeeper:** Clean CI build and database migration verification.

### Phase 2: Core Platform & Discovery (Weeks 3 – 6)
- **Primary Deliverables:** Better Auth session security, station/train profiles, point-to-point route creation, operational scheduling with collision prevention, live train search with availability aggregation.
- **Milestone Checkpoints:** `M3` (Auth & Master Data Complete), `M4` (Train Search Functional).
- **Gatekeeper:** Security audit of session cookies and search latency benchmark ($P_{95} \le 300\text{ ms}$).

### Phase 3: Transactional Engine & Checkout (Weeks 7 – 8)
- **Primary Deliverables:** Interactive visual seat canvas, high-concurrency 10-minute hold engine (`prisma.$transaction`), composite unique index enforcement, atomic clean-and-insert for expired holds (ADR-008), synchronized countdown timer.
- **Milestone Checkpoint:** `M5` (Booking Engine Complete).
- **Gatekeeper:** High-concurrency race condition verification with zero double-hold tolerance.

### Phase 4: Financial Finalization & Operations (Weeks 9 – 10)
- **Primary Deliverables:** Simulated payment gateway, transactional confirmation, 48-hour refund queue SLA handling, unique PNR generation, digital e-ticket with QR code, Passenger My Bookings, Operator Manifests, and Admin Refund Monitor.
- **Milestone Checkpoints:** `M6` (Simulated Payment & Ticketing), `M7` (Role Dashboards Complete).
- **Gatekeeper:** 48-hour refund message compliance and IDOR ownership verification.

### Phase 5: Hardening, Quality Assurance & Go-Live (Weeks 11 – 12)
- **Primary Deliverables:** Automated 50+ concurrent requests stress test, Playwright full journey E2E test, production Docker packaging, structured logging, health checks, Helmet security headers, rate limiting, and release tagging.
- **Milestone Checkpoints:** `M8` (Testing & Security Verification Complete), `M9` (Production Deployment Ready).
- **Gatekeeper:** All 30 acceptance criteria passing, zero critical vulnerabilities, production release candidate approved.
