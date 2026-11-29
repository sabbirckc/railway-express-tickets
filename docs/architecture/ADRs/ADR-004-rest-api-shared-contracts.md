# ADR-004: Decoupled REST API and Shared TypeScript Contract Layer

## Status
**Approved** (2026-11-29)

## Context
Next.js supports full-stack capabilities (Server Actions, Route Handlers), while Express.js is a dedicated Node.js backend. We needed to choose the boundary and protocol between the frontend presentation layer and the backend application layer.

Requirements:
- Strict separation of concerns (frontend owns presentation, backend owns business logic).
- Strict type safety across the network boundary without manual duplication.
- Predictable error and response envelopes for reliable client handling.

## Decision
We decouple the frontend and backend over a **standard REST API (`/api/v1`)** backed by a **shared TypeScript contract layer (`@railway/shared`)**:
1. All client-server communication occurs via standard HTTP REST endpoints with JSON payloads.
2. Zod schemas are defined in `packages/shared` and imported by:
   - Backend controllers/middleware for runtime payload validation.
   - Frontend components and React Hook Form for client-side form validation.
3. TypeScript DTO types are statically inferred from Zod schemas via `z.infer<typeof schema>`.
4. Unified response envelopes (`ApiSuccessResponse<T>` and `ApiErrorResponse`) standardize payload structure across all endpoints.

## Consequences

### Positive
- **Single Source of Truth:** Zero risk of type drift between frontend forms and backend validators.
- **Portability:** The Express REST API can serve other clients in the future (e.g., mobile apps or external booking partners) without rewriting Next.js Server Actions.
- **Clear Testing Boundaries:** Backend endpoints can be tested independently using `supertest` and Vitest without mounting React components.

### Negative / Trade-offs
- Network serialization overhead compared to in-process function calls.
- Requires maintaining typed fetch client wrappers in the frontend.
