# Backlog Traceability Matrix

**System:** Railway Express Ticket Booking System (`railway-express-tickets`)  
**Domain:** Agile Requirements & Engineering Traceability  
**Author:** Technical Product Owner & QA Architect  
**Status:** Approved Baseline (Stage 4.1)  
**Date:** 2026-11-30  

---

## 1. Full Agile-to-Architecture Traceability

$$\text{Epic} \longrightarrow \text{Feature} \longrightarrow \text{User Story} \longrightarrow \text{Technical Tasks} \longrightarrow \text{Use Cases} \longrightarrow \text{Acceptance Criteria} \longrightarrow \text{Business Rules} \longrightarrow \text{ADR}$$

| User Story | Epic | Feature | Key Technical Tasks | Use Cases | Acceptance Criteria | Business Rules | ADR Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **US-001** | `EPIC-001` | `FEAT-001` | TASK-001, TASK-002 | Foundation | Gate 1 (DoD) | - | ADR-001 |
| **US-002** | `EPIC-001` | `FEAT-002` | TASK-003, TASK-004 | Master Data | Gate 1, Gate 5 | BR-011 | ADR-007 |
| **US-003** | `EPIC-001` | `FEAT-003` | TASK-005, TASK-006 | All UCs | Gate 2, Gate 3 | - | ADR-004 |
| **US-004** | `EPIC-002` | `FEAT-004` | TASK-007, TASK-008 | `UC-001` | `AC-001`, `AC-002`, `AC-003` | `BR-021`, `BR-022` | ADR-005 |
| **US-005** | `EPIC-002` | `FEAT-004` | TASK-009 | `UC-002` | `AC-004`, `AC-005` | `BR-021`, `BR-022` | ADR-005 |
| **US-006** | `EPIC-002` | `FEAT-005` | TASK-010 | `UC-013`, `UC-016`, `UC-018` | `AC-022`, Gate 4 | `BR-021`, `BR-023` | ADR-005 |
| **US-007** | `EPIC-002` | `FEAT-006` | TASK-011, TASK-012 | `UC-001`, `UC-002` | `AC-001`, `AC-004` | `BR-021`, `BR-022` | ADR-005 |
| **US-008** | `EPIC-003` | `FEAT-007` | TASK-013, TASK-014 | `UC-018` | `AC-025`, `AC-026` | `BR-021` | ADR-007 |
| **US-009** | `EPIC-003` | `FEAT-008`, `009` | TASK-015 | `UC-019`, `UC-020` | `AC-025` | `BR-011`, `BR-021` | ADR-007 |
| **US-010** | `EPIC-004` | `FEAT-010` | TASK-016, TASK-017 | `UC-021`, `UC-022` | `AC-027` | `BR-011`, `BR-021` | ADR-007 |
| **US-011** | `EPIC-004` | `FEAT-011` | TASK-018, TASK-019 | `UC-003`, `UC-004` | `AC-006`, `AC-007`, `AC-008` | `BR-012` | ADR-004, ADR-007 |
| **US-012** | `EPIC-004` | `FEAT-012` | TASK-020 | `UC-017` | `AC-023`, `AC-024` | `BR-023` | ADR-004 |
| **US-013** | `EPIC-005` | `FEAT-013` | TASK-021, TASK-022 | `UC-005`, `UC-006` | `AC-009` | `BR-008`, `BR-011` | ADR-003, ADR-007 |
| **US-014** | `EPIC-005` | `FEAT-014` | TASK-023 | `UC-007` | `AC-010`, `AC-011`, `AC-013` | `BR-007`, `BR-014`, `BR-015` | ADR-002, ADR-007 |
| **US-015** | `EPIC-005` | `FEAT-015` | TASK-024 | `UC-005`, `UC-007` | `AC-009`, `AC-012` | `BR-008`, `BR-009` | ADR-003, ADR-008 |
| **US-016** | `EPIC-006` | `FEAT-016` | TASK-025 | `UC-007`, `UC-009` | `AC-010`, `AC-014` | `BR-001`, `BR-002`, `BR-003` | ADR-002 |
| **US-017** | `EPIC-006` | `FEAT-017`, `018` | TASK-026 | `UC-007`, `UC-008` | `AC-010` | `BR-001`, `BR-007` | ADR-004 |
| **US-018** | `EPIC-007` | `FEAT-019` | TASK-027 | `UC-008` | `AC-014`, `AC-016` | `BR-005`, `BR-006` | ADR-006 |
| **US-019** | `EPIC-007` | `FEAT-020` | TASK-028 | `UC-008`, `UC-009` | `AC-014` | `BR-002`, `BR-005` | ADR-002, ADR-007 |
| **US-020** | `EPIC-007` | `FEAT-021` | TASK-029, TASK-030 | `UC-008` | `AC-015` | `BR-003`, `BR-019` | ADR-006, ADR-008 |
| **US-021** | `EPIC-008` | `FEAT-022` | TASK-031 | `UC-009`, `UC-011` | `AC-018` | `BR-002` | ADR-004 |
| **US-022** | `EPIC-008` | `FEAT-023` | TASK-032 | `UC-011` | `AC-018`, `AC-019` | `BR-002`, `BR-024` | ADR-004 |
| **US-023** | `EPIC-009` | `FEAT-024` | TASK-033 | `UC-010` | `AC-017` | `BR-024` | ADR-004 |
| **US-024** | `EPIC-009` | `FEAT-025` | TASK-034 | `UC-012` | `AC-020` | `BR-018`, `BR-020` | ADR-001 |
| **US-025** | `EPIC-010` | `FEAT-026` | TASK-035 | `UC-013`, `UC-014`, `UC-015` | `AC-021` | `BR-021`, `BR-023` | ADR-004 |
| **US-026** | `EPIC-010` | `FEAT-027` | TASK-036 | `UC-016` | `AC-021`, `AC-022` | `BR-023` | ADR-004 |
| **US-027** | `EPIC-010` | `FEAT-028` | TASK-037 | `UC-017` | `AC-023`, `AC-024` | `BR-023` | ADR-004 |
| **US-028** | `EPIC-011` | `FEAT-029` | TASK-038 | `UC-018` to `UC-023` | `AC-025`, `AC-026`, `AC-027` | `BR-021` | ADR-007 |
| **US-029** | `EPIC-011` | `FEAT-030` | TASK-039 | `UC-024`, `UC-025` | `AC-028`, `AC-029` | `BR-021`, `BR-025` | ADR-005 |
| **US-030** | `EPIC-011` | `FEAT-031` | TASK-040 | `UC-026`, `UC-027` | `AC-030` | `BR-019`, `BR-021` | ADR-006 |
| **US-031** | `EPIC-012` | `FEAT-032` | TASK-041 | All UCs | Gate 5 | - | ADR-004 |
| **US-032** | `EPIC-012` | `FEAT-033` | TASK-042 | `UC-007` | `AC-011`, `AC-012` | `BR-014`, `BR-015` | ADR-002, ADR-008 |
| **US-033** | `EPIC-012` | `FEAT-034` | TASK-043 | `UC-001` to `UC-011` | All Passenger ACs | All Passenger BRs | All ADRs |
| **US-034** | `EPIC-013` | `FEAT-035` | TASK-044 | Ops | Gate 1 | - | ADR-001 |
| **US-035** | `EPIC-013` | `FEAT-036` | TASK-045 | Ops | Gate 6 | - | ADR-001 |
| **US-036** | `EPIC-013` | `FEAT-037` | TASK-046 | Security | Gate 4 | `BR-021`, `BR-022` | ADR-005 |

---

## 2. Traceability Verification Summary

- **Total Epics:** 13
- **Total Features:** 37
- **Total User Stories:** 36
- **Total Technical Tasks:** 46
- **Total Subtasks:** 58
- **PRD Requirements Coverage:** 100% of approved MVP functional requirements (`FR-1.1` through `FR-8.2`).
- **Use Case Coverage:** 100% of approved use cases (`UC-001` through `UC-027`).
- **Acceptance Criteria Coverage:** 100% of formal acceptance criteria (`AC-001` through `AC-030`).
- **Business Rules Enforcement:** 100% of formal business rules (`BR-001` through `BR-025`).
- **ADR Alignment:** 100% compliant with `ADR-001` through `ADR-008`.
