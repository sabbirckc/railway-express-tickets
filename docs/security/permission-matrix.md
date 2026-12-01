# Role-Based Access Control (RBAC) & Permission Matrix

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Authorization Pattern:** Role-Based Access Control (RBAC) + Resource Ownership Verification  
**Author:** Senior Application Security Engineer  
**Status:** Approved Security Baseline  
**Date:** 2026-11-30  

---

## 1. Role Definitions & Hierarchy

The system defines strictly **three authenticated roles** and one unauthenticated public state:

```
┌────────────────────────────────────────────────────────┐
│                    ROLE HIERARCHY                      │
├────────────────────────────────────────────────────────┤
│ 1. Public / Guest (Unauthenticated Visitor)            │
│    └─► Search train schedules & view seat maps.        │
├────────────────────────────────────────────────────────┤
│ 2. Passenger (Default Registered User)                 │
│    └─► Reserve seats, pay, view personal bookings.     │
├────────────────────────────────────────────────────────┤
│ 3. Operator (Station Master / Conductor)               │
│    └─► Inspect manifests, update operational delays.   │
├────────────────────────────────────────────────────────┤
│ 4. Admin (System Administrator)                        │
│    └─► Full master data CRUD, role management, audit.  │
└────────────────────────────────────────────────────────┘
```

---

## 2. Comprehensive Resource Permission Matrix

| Resource / Entity | Operation / Action | Public / Guest | `passenger` | `operator` | `admin` | Authorization Guard Rule |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Stations** | Read / Search | Yes | Yes | Yes | Yes | Publicly accessible |
| | Create / Edit / Delete | No | No | No | **Yes** | `requireRole(['admin'])` |
| **Trains & Coaches** | Read Rolling Stock | Yes | Yes | Yes | Yes | Publicly accessible |
| | Create / Edit / Delete | No | No | No | **Yes** | `requireRole(['admin'])` |
| **Routes** | Read Routes | Yes | Yes | Yes | Yes | Publicly accessible |
| | Create / Edit / Delete | No | No | No | **Yes** | `requireRole(['admin'])` |
| **Trips (Schedules)**| Search Schedules | Yes | Yes | Yes | Yes | Publicly accessible |
| | View Details | Yes | Yes | Yes | Yes | Publicly accessible |
| | Create Schedule | No | No | No | **Yes** | `requireRole(['admin'])` |
| | Update Delay / Status | No | No | **Yes** | **Yes** | `requireRole(['operator', 'admin'])` |
| **Seat Map** | View 100-Seat Matrix | Yes | Yes | Yes | Yes | Publicly accessible (Read-only) |
| **Seat Holds** | Acquire 10-Minute Hold | No | **Yes** | No | **Yes** | `requireRole(['passenger', 'admin'])` |
| | Release Hold | No | **Own Hold** | No | **Yes** | Must match `booking.userId === req.user.id` |
| **Bookings** | View Booking Details | No | **Own Only** | No | **Yes** | Must match `booking.userId === req.user.id` |
| | List Booking History | No | **Own Only** | No | **Yes** | Scoped to `where: { userId: req.user.id }` |
| **Payments** | Submit Checkout | No | **Own Only** | No | **Yes** | Must match `booking.userId === req.user.id` |
| | View Payment Record | No | **Own Only** | No | **Yes** | Must match `booking.userId === req.user.id` |
| **Tickets** | View Ticket Receipt | No | **Own Only** | **Yes** | **Yes** | Passenger owns ticket, or Operator/Admin |
| **Manifests** | View Passenger Manifest| No | No | **Yes** | **Yes** | `requireRole(['operator', 'admin'])` |
| | Export CSV / Print | No | No | **Yes** | **Yes** | `requireRole(['operator', 'admin'])` |
| **48-Hour Refunds** | View Queued Refunds | No | No | No | **Yes** | `requireRole(['admin'])` |
| | Process Refund Action | No | No | No | **Yes** | `requireRole(['admin'])` |
| **Audit Logs** | Inspect Audit Records | No | No | No | **Yes** | `requireRole(['admin'])` |
| **User Roles** | Change User Role | No | No | No | **Yes** | `requireRole(['admin'])` |

---

## 3. Resource Ownership Guard Specifications

### 3.1 Personal Booking Ownership Invariant
- **Rule:** A passenger may only view, hold, or checkout bookings where `booking.userId === req.user.id`.
- **Implementation Pattern:**
  ```typescript
  export async function authorizeBookingAccess(bookingId: string, currentUser: { id: string; role: string }) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, userId: true },
    });

    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (currentUser.role !== 'admin' && booking.userId !== currentUser.id) {
      throw new ForbiddenError('You do not have permission to access this booking record');
    }

    return booking;
  }
  ```

---

## 4. Role Elevation Prevention Rules

1. **Hardcoded Self-Registration:**
   - The user registration endpoint (`POST /api/v1/auth/register`) enforces `role: "passenger"` directly in the service logic.
   - The registration DTO in `@railway/shared` explicitly omits the `role` field. Any client attempt to inject `{ role: "admin" }` is stripped by Zod before reaching the database.
2. **Admin-Only Role Promotion:**
   - Promotion to `operator` or `admin` can only be performed via the protected administrative endpoint:
     `PATCH /api/v1/admin/users/:userId/role`
   - This endpoint requires `requireRole(['admin'])`. An admin cannot revoke their own admin permissions (preventing administrative lockout).

---

*This document establishes the official permission matrix and access control invariants for Stage 8.*
