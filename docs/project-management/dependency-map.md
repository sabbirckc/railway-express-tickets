# Engineering Dependency Map & Critical Path

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Architecture & Agile Execution Dependencies  
**Author:** Technical Delivery Manager & Senior Software Architect  
**Status:** Approved Specification (Stage 4.2)  
**Date:** 2026-11-30  

---

## 1. System Dependency Network

The implementation of the Railway Express Ticket Booking System follows a strict, layered technical hierarchy. Work is sequenced so that no component is implemented before its foundational prerequisites are verified.

```mermaid
flowchart TD
    classDef foundation fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef auth fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef master fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef search fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px;
    classDef booking fill:#fbe9e7,stroke:#d84315,stroke-width:2px;
    classDef pay fill:#ede7f6,stroke:#512da8,stroke-width:2px;
    classDef ticket fill:#e0f2f1,stroke:#00796b,stroke-width:2px;
    classDef ui fill:#f9fbe7,stroke:#827717,stroke-width:2px;
    classDef qa fill:#eceff1,stroke:#455a64,stroke-width:2px;

    %% Foundation
    M1["M1: Approved Architecture & ADRs"]:::foundation
    US001["US-001: Monorepo Workspaces"]:::foundation
    US002["US-002: Prisma MongoDB Schema"]:::foundation
    US003["US-003: Shared Contracts & Zod"]:::foundation

    M1 --> US001
    US001 --> US002
    US001 --> US003

    %% Auth & Master Data
    US004["US-004: Better Auth & Cookies"]:::auth
    US005["US-005: Login & Session"]:::auth
    US006["US-006: RBAC Middleware"]:::auth
    US008["US-008: Station Catalog"]:::master
    US009["US-009: Train Profiles & 100 Seats"]:::master

    US002 & US003 --> US004
    US004 --> US005 --> US006
    US006 --> US008
    US006 --> US009

    %% Search & Schedules
    US010["US-010: Routes & Schedules"]:::search
    US011["US-011: Public Train Search"]:::search
    US012["US-012: Delay Updates"]:::search

    US008 & US009 --> US010
    US010 --> US011
    US006 & US010 --> US012

    %% Booking & Concurrency Engine
    US013["US-013: 20x5 Visual Seat Map"]:::booking
    US014["US-014: Atomic 10-Min Hold Engine"]:::booking
    US015["US-015: Clean-and-Insert Expired Holds"]:::booking
    US016["US-016: Booking State Machine"]:::booking
    US017["US-017: Checkout & Live Timer"]:::booking

    US011 --> US013
    US013 --> US014
    US014 --> US015
    US014 --> US016
    US014 & US016 --> US017

    %% Payment & Ticket Generation
    US018["US-018: Simulated Payment Gateway"]:::pay
    US019["US-019: Transactional Confirmation"]:::pay
    US020["US-020: Expired Hold 48h Refund"]:::pay
    US021["US-021: PNR & Ticket Issuance"]:::ticket
    US022["US-022: Digital E-Ticket UI"]:::ticket

    US016 & US017 --> US018
    US018 --> US019
    US018 & US019 --> US020
    US019 --> US021 --> US022

    %% Role Dashboards
    US023["US-023: Passenger My Bookings"]:::ui
    US025["US-025: Operator Dashboard"]:::ui
    US026["US-026: Passenger Manifest CSV"]:::ui
    US028["US-028: Admin Catalog Portals"]:::ui
    US030["US-030: Admin Refund Queue"]:::ui

    US019 & US022 --> US023
    US006 & US011 --> US025
    US025 --> US026
    US008 & US009 & US010 --> US028
    US020 --> US030

    %% QA & Production
    US032["US-032: Concurrency Stress Test"]:::qa
    US033["US-033: Playwright E2E Suite"]:::qa
    US034["US-034: Production Containers"]:::qa

    US014 & US015 --> US032
    US022 & US023 --> US033
    US032 & US033 --> US034
```

---

## 2. Critical Path Analysis

The **Critical Path** represents the longest unbroken sequence of dependent engineering tasks that dictates the minimum completion timeline. A delay in any task on this path will delay final delivery.

### 2.1 Critical Path Sequence

| Step | Backlog Item | Milestone | Description | Est. Duration | Risk |
| :---: | :--- | :---: | :--- | :---: | :---: |
| **CP-1** | `US-001`, `US-002`, `US-003` | `M2` | Monorepo setup, Prisma MongoDB baseline, shared contracts | 2 Weeks | Low |
| **CP-2** | `US-004`, `US-005`, `US-006` | `M3` | Better Auth integration, session management, RBAC middleware | 2 Weeks | Medium |
| **CP-3** | `US-008`, `US-009`, `US-010` | `M3` / `M4` | Master stations, trains, routes, and operational schedules | 1.5 Weeks | Low |
| **CP-4** | `US-011`, `US-013` | `M4` / `M5` | Live train search and interactive visual seat map | 1.5 Weeks | Medium |
| **CP-5** | `US-014`, `US-015` | `M5` | **Atomic 10-minute hold engine & expired hold replacement** | 2 Weeks | **HIGH** |
| **CP-6** | `US-018`, `US-019`, `US-020` | `M6` | **Simulated payment, confirmation & 48-hour refund queue** | 1.5 Weeks | **HIGH** |
| **CP-7** | `US-021`, `US-022` | `M6` | Unique PNR locator and digital e-ticket rendering | 1 Week | Low |
| **CP-8** | `US-032`, `US-033` | `M8` | Concurrency race-condition stress testing and Playwright E2E | 1.5 Weeks | **HIGH** |
| **CP-9** | `US-034`, `US-036` | `M9` | Containerization, security hardening, and deployment verification | 1 Week | Low |

### 2.2 Total Critical Path Duration
- **Minimum Execution Duration:** **12 Weeks (6 Sprints)**.
- **Critical Path Slack / Float:** The core transactional engine (CP-5 and CP-6) has zero float. Any blocking defect during MongoDB transaction testing will immediately compress downstream QA and release windows.

---

## 3. Parallel Workstreams & Decoupled Execution

To optimize velocity, non-critical tasks are partitioned into parallel tracks that run alongside the critical path:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PARALLEL ENGINEERING TRACKS                     │
├─────────────────┬──────────────────────────────────────────────────────┤
│ Track A         │ Core Critical Path: Monorepo -> Auth -> Schedules    │
│ (Backend Core)  │ -> Hold Engine -> Transactions -> Payment -> Ticket  │
├─────────────────┼──────────────────────────────────────────────────────┤
│ Track B         │ Frontend UI / Dashboards: Auth Pages -> Search UI    │
│ (Frontend Lead) │ -> Seat Map Canvas -> Checkout UI -> Role Portals    │
├─────────────────┼──────────────────────────────────────────────────────┤
│ Track C         │ Operational / Governance: Operator Manifests ->      │
│ (Admin & Ops)   │ Delay Updating Console -> Admin Master Catalog UIs   │
├─────────────────┼──────────────────────────────────────────────────────┤
│ Track D         │ Quality & DevOps: Contract Unit Tests -> Supertest   │
│ (QA & Infra)    │ -> High-Concurrency Harness -> Docker -> Security    │
└─────────────────┴──────────────────────────────────────────────────────┘
```

1. **Frontend Mock Integration (Track B):** The frontend engineer can build UI components (Search cards, Seat Map grid, Checkout countdown) against `@railway/shared` contract mock fixtures while the backend team implements database transactions.
2. **Operator & Admin Portals (Track C):** The Operator Passenger Manifest (`US-026`) and Admin Master Data portals (`US-028`) can be implemented in parallel once authentication (`US-006`) is in place, without blocking the passenger booking engine.
3. **Automated Testing & Concurrency Harness (Track D):** The QA engineer can construct the concurrency stress test harness (`US-032`) during Sprint 4 while the hold engine endpoints are being finalized.
