# Executive Product Roadmap & Governance

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Product Roadmap & Project Governance  
**Author:** Senior Agile Project Manager & Technical Delivery Manager  
**Status:** Approved Executive Roadmap (Stage 4.2)  
**Date:** 2026-11-30  

---

## 1. Executive Summary

The Railway Express Ticket Booking System roadmap outlines the structured transition from architecture design to a production-ready, high-concurrency intercity railway ticketing platform.

The delivery plan executes across **6 two-week sprints (12 calendar weeks)**, guided by **9 verified milestones (M1 to M9)** and governed by strict Agile ceremonies and Definition of Done standards.

```
┌────────────────────────────────────────────────────────────────────────┐
│                      EXECUTIVE ROADMAP (MVP RELEASE)                   │
├─────────────┬─────────────┬─────────────┬─────────────┬────────────────┤
│ SPRINT 1    │ SPRINT 2    │ SPRINT 3    │ SPRINT 4    │ SPRINT 5 & 6   │
│ Weeks 1-2   │ Weeks 3-4   │ Weeks 5-6   │ Weeks 7-8   │ Weeks 9-12     │
├─────────────┼─────────────┼─────────────┼─────────────┼────────────────┤
│ Foundation  │ Auth &      │ Search &    │ Seat Holds  │ Payment, Dash- │
│ & Monorepo  │ Master Data │ Schedules   │ & Booking   │ boards & GoLive│
│ (M1, M2)    │ (M3)        │ (M4)        │ (M5)        │ (M6,M7,M8,M9)  │
└─────────────┴─────────────┴─────────────┴─────────────┴────────────────┘
```

---

## 2. Project Tracking & Agile Governance

### 2.1 Backlog Item Lifecycle Statuses
All backlog items progress through standardized lifecycle states:

```
[Backlog] ──► [Ready] ──► [In Progress] ──► [In Review] ──► [Done]
                                  │
                                  ▼
                              [Blocked]
```

- **Backlog:** Item captured and groomed, awaiting sprint planning.
- **Ready:** Item meets Definition of Ready (DoR); requirements, acceptance criteria, and dependencies are clear.
- **In Progress:** Actively being implemented by an engineer.
- **In Review:** Pull Request created; peer review and automated CI checks in progress.
- **Done:** Item satisfies all 8 gates of the Definition of Done (`docs/project-management/definition-of-done.md`).
- **Blocked:** Work is obstructed by external dependencies, technical impediments, or environment issues.

### 2.2 Impediment & Blocked Task Management
- Any task marked `Blocked` must immediately trigger a notification to the Tech Lead and Delivery Manager.
- If an impediment cannot be resolved within **24 hours**, an architectural or resource escalation occurs.
- Tasks blocked by high-concurrency race condition defects or MongoDB transaction behavior invoke the contingencies outlined in `docs/project-management/risk-register.md`.

### 2.3 Scope Change Management (Change Request Process)
- The approved MVP scope is formally baseline-locked.
- Any proposed scope adjustment (e.g. adding intermediate stops, custom coach layouts, or payment gateway alterations) requires a formal Change Request (CR) evaluating:
  1. Impact on Critical Path duration.
  2. Impact on database unique constraint architecture.
  3. Risk of introducing double-booking vulnerabilities.
- No scope modification can be implemented without formal Product Owner approval.

### 2.4 Agile Ceremonies & Progress Cadence
- **Daily Standup (15 mins):** Yesterday's achievements, today's goals, active blockers.
- **Sprint Planning (Every 2 weeks):** Scope commitment, task breakdown review, velocity calibration.
- **Sprint Review & Demo (Every 2 weeks):** Working software demonstration against acceptance criteria; milestone sign-off.
- **Sprint Retrospective (Every 2 weeks):** Process improvements, technical debt review, workflow adjustments.
- **Burndown & Progress Reporting:** Weekly velocity tracking comparing estimated Story Points against completed points.

---

## 3. Milestone Delivery Alignment

| Milestone | Sprint | Target Week | Critical Deliverables | Primary Exit Condition |
| :--- | :---: | :---: | :--- | :--- |
| **M1: Requirements & Architecture** | Pre-Sprint | Day 0 | PRD, ADR-001 to ADR-008, Database & API specs, Backlog | All specs approved. Status: **DONE** |
| **M2: Monorepo & Backend Foundation** | Sprint 1 | Week 2 | Monorepo scaffolding, Prisma MongoDB setup, `@railway/shared` | Monorepo builds cleanly in CI |
| **M3: Auth & Master Catalogs** | Sprint 2 | Week 4 | Better Auth HTTP-only cookies, RBAC, Station/Train CRUD | Auth & master data integration tests pass |
| **M4: Train Search Functional** | Sprint 3 | Week 6 | Routes, schedules, public train search API, operator delays | Search response $P_{95} \le 300\text{ ms}$ |
| **M5: Concurrency Engine Complete** | Sprint 4 | Week 8 | Visual seat map, atomic 10-min hold, ADR-008 clean-and-insert | Zero double-booking under concurrent load |
| **M6: Payment & E-Ticketing** | Sprint 5 | Week 10 | Simulated gateway, PNR generator, e-ticket view, 48h refund SLA | Post-expiration 48h refund queue verified |
| **M7: Role Dashboards Complete** | Sprint 5 | Week 10 | Passenger My Bookings, Operator Manifests, Admin refund monitor | IDOR protection & manifest export verified |
| **M8: Testing & Security Audit** | Sprint 6 | Week 11 | 50+ concurrency stress test, Playwright E2E suite, Helmet/CORS | All 30 ACs pass green in CI |
| **M9: Production Deployment Ready** | Sprint 6 | Week 12 | Docker containerization, health checks, environment validator | Staging deployment dry-run approved |

---

## 4. Post-MVP Vision & Future Roadmap (Phase 2 & Phase 3)

Features deferred to prevent MVP scope creep are organized into subsequent product phases:

```mermaid
flowchart TD
    classDef mvp fill:#e8f5e9,stroke:#388e3c,stroke-width:2px;
    classDef p2 fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef p3 fill:#fff3e0,stroke:#f57c00,stroke-width:2px;

    MVP["Phase 1: Production MVP (Weeks 1-12)<br/>• 100 Uniform Seats (Single Class)<br/>• Point-to-Point Direct Routes<br/>• Atomic 10-Min Holds & ADR-008<br/>• Simulated Payment & 48h Refund SLA<br/>• Role Dashboards & Manifest Export"]:::mvp

    P2["Phase 2: Commercial Scale (Months 4-6)<br/>• Multi-Stop Route Topology & Segment Reuse<br/>• Multi-Coach Classes (Shovon, Snigdha, AC)<br/>• Real Mobile Payment Gateways (bKash, Nagad)<br/>• Official BR Tiered Cancellation & Refund Slabs<br/>• Automated Refund Disbursement Job"]:::p2

    P3["Phase 3: National Operations (Months 7-12)<br/>• National ID (NID / Porichoy API) Verification<br/>• TTE Onboard Mobile Scanner App (Live QR)<br/>• Automated Recurring Schedule Timetable Generator<br/>• Waiting List / RAC Allocation Queue<br/>• SMS & WhatsApp Ticket Dispatch"]:::p3

    MVP --> P2 --> P3
```

- **Phase 2 (Commercial Scale):**
  - Implement multi-stop segment inventory bitmask allocation.
  - Multi-class coach configurations (Shovon Chair, Snigdha AC).
  - Production payment gateway integration with bKash, Nagad, and local merchant aggregators.
  - Implement official Bangladesh Railway tiered cancellation refund deduction rules.
  - Automated refund disbursement background job.
- **Phase 3 (National Operations):**
  - Real-time biometric and National ID (NID / Porichoy API) identity verification.
  - Train Ticket Examiner (TTE) mobile application for live digital QR scanning.
  - Waiting list / RAC queue allocation engine.
