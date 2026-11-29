# Design System & Component Library

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Design Framework:** Tailwind CSS + shadcn/ui + Lucide Icons  
**Accessibility Target:** WCAG 2.1 AA Compliance  
**Author:** Senior UI/UX Designer  
**Status:** Approved Design Baseline  
**Date:** 2026-11-29  

---

## 1. Visual Foundations

### 1.1 Color Palette & Semantic Tokens
The color palette reflects modern railway precision—combining trusted transit greens/emeralds with functional neutrals and high-contrast status colors.

```css
:root {
  /* Brand / Primary */
  --primary: #0F766E;          /* Railway Teal / Emerald 700 */
  --primary-hover: #115E59;    /* Emerald 800 */
  --primary-foreground: #FFFFFF;

  /* Accent / Secondary */
  --secondary: #0284C7;        /* Sky Blue 600 */
  --secondary-foreground: #FFFFFF;

  /* Neutrals & Surfaces */
  --background: #F8FAFC;       /* Slate 50 */
  --foreground: #0F172A;       /* Slate 900 */
  --card: #FFFFFF;
  --card-foreground: #0F172A;
  --muted: #F1F5F9;            /* Slate 100 */
  --muted-foreground: #64748B; /* Slate 500 */
  --border: #E2E8F0;           /* Slate 200 */

  /* Seat Status Tokens (WCAG 2.1 AA Verified) */
  --seat-available-bg: #FFFFFF;
  --seat-available-border: #94A3B8;  /* Slate 400 */
  --seat-available-text: #0F172A;

  --seat-selected-bg: #2563EB;        /* Blue 600 */
  --seat-selected-border: #1D4ED8;    /* Blue 700 */
  --seat-selected-text: #FFFFFF;

  --seat-held-bg: #FEF3C7;            /* Amber 100 */
  --seat-held-border: #D97706;        /* Amber 600 */
  --seat-held-text: #92400E;          /* Amber 800 */

  --seat-booked-bg: #E2E8F0;          /* Slate 200 */
  --seat-booked-border: #CBD5E1;      /* Slate 300 */
  --seat-booked-text: #94A3B8;        /* Slate 400 */

  /* Operational Status Badges */
  --status-on-time: #16A34A;          /* Green 600 */
  --status-delayed: #DC2626;          /* Red 600 */
  --status-boarding: #D97706;         /* Amber 600 */
  --status-departed: #475569;         /* Slate 600 */
}
```

---

### 1.2 Typography Hierarchy
Font Family: **Inter** (fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).

| Scale Token | Font Size / Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `text-3xl` | $30\text{px} / 36\text{px}$ | Bold (700) | Hero title, confirmation headline |
| `text-2xl` | $24\text{px} / 32\text{px}$ | SemiBold (600) | Section headers, modal titles |
| `text-xl` | $20\text{px} / 28\text{px}$ | SemiBold (600) | Card headings, train names |
| `text-base` | $16\text{px} / 24\text{px}$ | Regular (400) / Medium (500) | Body text, input labels, seat numbers |
| `text-sm` | $14\text{px} / 20\text{px}$ | Medium (500) | Secondary metadata, station codes, table headers |
| `text-xs` | $12\text{px} / 16\text{px}$ | Regular (400) / SemiBold (600) | Badges, seat legends, help text |

---

## 2. Seat Map Semantics & States

The 100-seat layout must provide unambiguous, instant visual affordance:

```
[ AVAILABLE ]          [ SELECTED ]           [ HELD (10m) ]          [ BOOKED ]
+------------+         +------------+         +------------+         +------------+
|    014     |         | ///014///  |         | ===014===  |         |  \ 014 /   |
|            |         |            |         |            |         |   \  /     |
+------------+         +------------+         +------------+         +------------+
White bg               Solid Blue bg          Amber striped bg       Muted Gray bg
Dark text              White text             Dark Amber text        Crossed-out text
Hover: Emerald ring    Selected checkmark     Clock icon badge       Cursor: not-allowed
```

### Accessibility Specifications for Seat Tiles:
- **ARIA Label:** `aria-label="Seat 14, Window seat, Available, Price 450 Taka"`
- **Selected State:** `aria-pressed="true"`
- **Disabled State:** `aria-disabled="true"` for held and booked seats.
- **Keyboard Navigation:** Native `<button>` elements supporting `Tab`, `Space`, and `Enter`. Focus indicator: `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`.

---

## 3. Core Component Library (shadcn/ui Primitives)

### 3.1 Button Component
Variants:
- `primary`: Solid Emerald 700. For primary calls to action ("Find Trains", "Proceed to Checkout", "Pay Now").
- `secondary`: Subtle slate background with dark text. For secondary actions ("Back", "Modify Search").
- `outline`: Border with transparent background. For ancillary actions ("Print Ticket", "Export CSV").
- `destructive`: Red 600. For high-risk actions ("Cancel Hold").

### 3.2 Live Countdown Timer (`HoldTimerWidget`)
- **Visual Design:** Prominent sticky bar at the top of the checkout flow.
- **Color Progression:**
  - $> 03:00$ remaining: Neutral Slate surface (`#F1F5F9`) with Emerald clock icon.
  - $01:00 \dots 03:00$ remaining: Amber border and text (`#D97706`).
  - $< 01:00$ remaining: Pulsing Red border (`#DC2626`) with alert icon.
- **Accessibility:** `aria-live="polite"` announces remaining time at 5:00, 2:00, 1:00, and 30-second marks.

### 3.3 Status Badges (`StatusBadge`)
- `ON_TIME`: Emerald background (`#DCFCE7`), Emerald text (`#166534`), Dot indicator.
- `DELAYED`: Red background (`#FEE2E2`), Red text (`#991B1B`), Alert icon.
- `DEPARTED`: Slate background (`#E2E8F0`), Slate text (`#475569`).
- `PENDING`: Amber background (`#FEF3C7`), Amber text (`#92400E`), Clock icon.
- `CONFIRMED`: Green background (`#DCFCE7`), Green text (`#166534`), Checkmark icon.

---

## 4. Loading States & Skeletons

To avoid layout shift (CLS) during API fetches:

```
+-------------------------------------------------------------------------------------------------------+
|  [ Skeleton Card Loader ]                                                                             |
|  [======================]                                              [============]                 |
|  [====] -------------------------------------------------------------> [====]                         |
|  [======================]                                              [============]                 |
+-------------------------------------------------------------------------------------------------------+
```

1. **`SearchCardSkeleton`:** Pulsing animated gray rectangles matching the dimensions of train schedule cards.
2. **`SeatGridSkeleton`:** $20 \times 5$ grid of pulsing neutral boxes rendered while `GET /trips/:id/seats` resolves.
3. **`ManifestTableSkeleton`:** 5 animated table rows rendered while operator manifests load.

---

## 5. Empty & Error States

### 5.1 Empty State: No Trains Found
- **Illustration:** Muted railway tracks icon (`Lucide: TrainFront`).
- **Heading:** "No Trains Scheduled for this Route"
- **Description:** "We could not find any active train services between Dhaka and Sylhet on 2026-12-05."
- **Action Buttons:** `Check Next Day (2026-12-06)` and `Modify Station Selection`.

### 5.2 Error State: Seat Collision (HTTP 409 Conflict)
- **Component:** Destructive Alert Modal (`Dialog`).
- **Icon:** `Lucide: AlertTriangle` in Red 600.
- **Title:** "Seat Selection Unavailable"
- **Message:** "Seat #14 was just reserved by another traveler while you were selecting. Please choose another seat to proceed."
- **Action Button:** `Update Seat Selection` (refreshes the seat matrix in place).

### 5.3 Error State: 10-Minute Hold Expired (HTTP 422)
- **Component:** Overlay Dialog.
- **Title:** "Reservation Window Expired"
- **Message:** "Your 10-minute hold has elapsed and the seats have been released back into available inventory."
- **Action Button:** `Start Over` (redirects to search).

---

## 6. Responsive Breakpoint Matrix

| Viewport | Screen Width | Layout Strategy |
| :--- | :--- | :--- |
| **Mobile** | $375\text{px} \dots 639\text{px}$ | Single column, full-width search card, horizontal scrolling seat map or 5-column compact tiles, sticky bottom checkout bar. |
| **Tablet** | $640\text{px} \dots 1023\text{px}$ | 2-column search hero, side-by-side trip summary and seat grid, collapsible admin sidebar. |
| **Desktop** | $\ge 1024\text{px}$ | Full $20 \times 5$ seat grid alongside live sticky order summary card, persistent admin navigation sidebar. |

---

*This design system guarantees visual consistency, accessibility compliance, and predictable UI states across all passenger and administrative surfaces.*
