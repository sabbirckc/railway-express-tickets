# Project Risk Register & Contingency Plan

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Risk Governance & Technical Contingency  
**Author:** Technical Delivery Manager & Senior Software Architect  
**Status:** Approved Risk Registry (Stage 4.2)  
**Date:** 2026-11-30  

---

## 1. Risk Evaluation Framework

All architectural, operational, and delivery risks are evaluated using a standard $3 \times 4$ probability/impact matrix:

| Probability \ Impact | Low | Medium | High | Critical |
| :---: | :---: | :---: | :---: | :---: |
| **High** | Medium | High | Critical | **Critical** |
| **Medium** | Low | Medium | High | **Critical** |
| **Low** | Low | Low | Medium | High |

---

## 2. Risk Registry

### RSK-001: Better Auth and MongoDB Adapter Compatibility
- **Description:** Better Auth is an evolving framework. Integrating it with Express and MongoDB via Prisma adapter might encounter typing quirks, session schema mismatches, or cookie parsing issues.
- **Probability:** Medium
- **Impact:** High
- **Risk Severity:** **High**
- **Mitigation Strategy:**
  - Verify official Better Auth MongoDB/Prisma adapter documentation upfront in Sprint 1 before writing application code.
  - Mount Better Auth handler (`toNodeHandler(auth)`) strictly **before** `express.json()` to avoid raw body stream consumption.
  - Pin exact library versions in `package.json`.
- **Owner Role:** Senior Full-Stack Engineer / Tech Lead
- **Contingency Plan:** If Better Auth MongoDB adapter exhibits breaking defects, fall back to native custom session management using signed HTTP-only cookies and bcrypt password hashing (estimated 8h fallback implementation).

---

### RSK-002: MongoDB Multi-Document Transaction Requirements (Replica Set)
- **Description:** MongoDB requires a replica set deployment to support multi-document transactions (`prisma.$transaction`). A standalone local MongoDB instance without replica set configuration will throw transaction errors during development or testing.
- **Probability:** Medium
- **Impact:** Critical
- **Risk Severity:** **Critical**
- **Mitigation Strategy:**
  - Target MongoDB Atlas cloud cluster (which runs replica sets by default) for all staging and integration testing.
  - Provide a pre-configured Docker Compose file running a single-node replica set (`mongod --replSet rs0`) for offline local development.
  - Document local replica set initialization script (`rs.initiate()`) in setup documentation.
- **Owner Role:** Backend Engineer / DevOps
- **Contingency Plan:** Automated setup scripts detect standalone MongoDB instances and fail fast with clear instructions on switching to Atlas or starting the replica set container.

---

### RSK-003: Seat Reservation Concurrency & Race Conditions
- **Description:** Peak booking spikes (e.g. ticket release rush) could produce sub-millisecond race conditions where multiple requests attempt to hold or book the same seat simultaneously, risking double-allocation.
- **Probability:** High
- **Impact:** Critical
- **Risk Severity:** **Critical**
- **Mitigation Strategy:**
  - Enforce hardware-level storage uniqueness via MongoDB composite unique index `@@unique([tripId, seatNumber])` on `seat_reservations`.
  - Wrap hold creation inside atomic transactions (`prisma.$transaction`).
  - Map MongoDB `E11000` / Prisma `P2002` error codes cleanly to HTTP `409 Conflict` (`SEAT_ALREADY_RESERVED`).
  - Execute automated concurrency stress testing simulating 50+ simultaneous requests in Sprint 6 (`TASK-042`).
- **Owner Role:** Senior Software Architect
- **Contingency Plan:** If MongoDB write locks experience extreme latency spikes under stress, implement distributed redis-based semaphore pre-locking ahead of the database transaction.

---

### RSK-004: Seat-Reuse Scope & Intermediate Journey Segment Ambiguity
- **Description:** Attempting to implement multi-stop intermediate station segment reuse in MongoDB without relational interval indexing risks severe concurrency defects and double-allocation across journey legs.
- **Probability:** Low (Scope is approved as point-to-point)
- **Impact:** Critical
- **Risk Severity:** Medium
- **Mitigation Strategy:**
  - Strictly enforce approved ADR-002 and ADR-007 baseline: MVP is **point-to-point only** (direct runs).
  - Explicitly reject multi-stop segment reuse in MVP backlog.
  - Require formal Product Owner sign-off before introducing intermediate stops in Phase 2.
- **Owner Role:** Technical Product Owner
- **Contingency Plan:** If stakeholders mandate intermediate stops before launch, freeze sprint commitments and conduct an architectural design spike to model leg-segment bitmasks in MongoDB.

---

### RSK-005: Integration Delays Between Next.js Frontend and Express Backend
- **Description:** Frontend and backend developers working on separate workspaces could diverge on API payload schemas, causing major integration bottlenecks late in the sprint.
- **Probability:** Medium
- **Impact:** Medium
- **Risk Severity:** Medium
- **Mitigation Strategy:**
  - Enforce `@railway/shared` contract package from Day 1 (`US-003`). Both apps import the exact same Zod schemas and TypeScript DTOs.
  - Mock API responses based on shared contracts so frontend can build UI without waiting for live endpoints.
  - Continuous integration builds all workspaces simultaneously; any contract breaking change breaks the build.
- **Owner Role:** Tech Lead / Full-Stack Engineer
- **Contingency Plan:** Pair programming sessions between frontend and backend leads during Sprint 3 and 4 to resolve integration mismatches.

---

### RSK-006: High-Concurrency Automated Testing Bottlenecks
- **Description:** Setting up deterministic automated race-condition tests across distributed requests can be flaky, slow down CI pipelines, or require external load-testing tools.
- **Probability:** Medium
- **Impact:** Medium
- **Risk Severity:** Medium
- **Mitigation Strategy:**
  - Author a lightweight in-process Node.js concurrency harness using `Promise.all` launching 50 parallel requests against Supertest / local API instance (`TASK-042`).
  - Isolate stress tests into a separate test suite (`npm run test:stress`) so standard unit and integration tests remain sub-second fast.
- **Owner Role:** QA Architect
- **Contingency Plan:** Use k6 / Artillery scripts in headless container if Node.js in-process harness does not generate sufficient concurrent load.

---

### RSK-007: Production Deployment & Atlas Network Configuration
- **Description:** Deploying containerized Express backend and Next.js frontend to cloud hosts while securely connecting to MongoDB Atlas can encounter IP whitelist blocks, SSL handshake issues, or environment variable omissions.
- **Probability:** Medium
- **Impact:** High
- **Risk Severity:** **High**
- **Mitigation Strategy:**
  - Use MongoDB Atlas IP Access List configured with container VPC peering or secure static NAT gateway IPs.
  - Validate all required environment variables (`MONGODB_URL`, `BETTER_AUTH_SECRET`, `PORT`, `FRONTEND_URL`) on server startup using Zod schema (`TASK-044`); fail fast with human-readable error if variables are missing.
  - Conduct deployment dry-run in staging environment during Sprint 6.
- **Owner Role:** DevOps / Infrastructure Lead
- **Contingency Plan:** Pre-configured Docker Compose deployment template for single-host VM deployment if cloud container orchestration encounters unexpected provisioning delays.

---

## 3. Summary Risk Matrix

| Risk ID | Risk Name | Severity | Primary Mitigation | Contingency |
| :--- | :--- | :---: | :--- | :--- |
| **RSK-001** | Better Auth & MongoDB Adapter | High | Mount before express.json(); pin versions | Fall back to custom signed session cookies |
| **RSK-002** | MongoDB Replica Set Requirement | **Critical** | Target Atlas cloud; Docker Compose rs0 local | Auto-detect standalone instances and fail fast |
| **RSK-003** | Seat Reservation Concurrency | **Critical** | MongoDB unique index `[tripId, seatNumber]` | Distributed Redis pre-locking semaphore |
| **RSK-004** | Segment Seat-Reuse Ambiguity | Medium | Point-to-point scope locked by ADR-002 | Freeze scope; execute architectural spike |
| **RSK-005** | Frontend/Backend Integration Lag | Medium | Shared Zod contract package `@railway/shared` | Contract-first mock fixtures & pair programming |
| **RSK-006** | Concurrency Testing Bottlenecks | Medium | Node.js in-process Promise.all harness | Headless k6 container stress runner |
| **RSK-007** | Production Atlas Connectivity | High | Startup Zod validation & Atlas VPC peering | Docker Compose staging dry-run |
