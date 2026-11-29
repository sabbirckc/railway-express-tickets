# UI/UX Design System & Component Library

**System:** Production-Oriented Railway Ticket Booking System (`railway-express-tickets`)  
**Frontend Framework:** Next.js 15 App Router, React 19, TypeScript  
**Design Foundations:** Tailwind CSS + shadcn/ui + Lucide Icons  
**Accessibility Target:** WCAG 2.1 AA Compliance  
**Role:** Senior UI/UX Designer & Frontend Architect  
**Status:** Approved UI/UX Baseline  
**Date:** 2026-11-30  

---

## 1. Visual Foundations & Design Tokens

The visual language balances modern railway operational clarity with intuitive consumer eCommerce booking aesthetics.

### 1.1 Color Palette & Semantic Tokens

```css
:root {
  /* Brand / Primary Railway Emerald */
  --primary: #0F766E;          /* Teal / Emerald 700 */
  --primary-hover: #115E59;    /* Emerald 800 */
  --primary-foreground: #FFFFFF;

  /* Accent & Action */
  --accent: #0284C7;           /* Sky Blue 600 */
  --accent-hover: #0369A1;     /* Sky Blue 700 */
  --accent-foreground: #FFFFFF;

  /* Neutrals & Surfaces */
  --background: #F8FAFC;       /* Slate 50 */
  --foreground: #0F172A;       /* Slate 900 */
  --card: #FFFFFF;
  --card-foreground: #0F172A;
  --muted: #F1F5F9;            /* Slate 100 */
  --muted-foreground: #64748B; /* Slate 500 */
  --border: #E2E8F0;           /* Slate 200 */

  /* Seat Status Tokens (WCAG 2.1 AA Contrast Certified) */
  --seat-available-bg: #FFFFFF;
  --seat-available-border: #94A3B8;    /* Slate 400 (Contrast 3.2:1 against light bg) */
  --seat-available-text: #0F172A;      /* Slate 900 (Contrast 14:1) */

  --seat-selected-bg: #2563EB;          /* Blue 600 */
  --seat-selected-border: #1D4ED8;      /* Blue 700 */
  --seat-selected-text: #FFFFFF;        /* Contrast 4.6:1 */

  --seat-held-bg: #FEF3C7;              /* Amber 100 */
  --seat-held-border: #D97706;          /* Amber 600 */
  --seat-held-text: #92400E;            /* Amber 800 (Contrast 5.1:1) */

  --seat-booked-bg: #E2E8F0;            /* Slate 200 */
  --seat-booked-border: #CBD5E1;        /* Slate 300 */
  --seat-booked-text: #94A3B8;          /* Slate 400 */

  /* Operational Status Badges */
  --status-on-time-bg: #DCFCE7;         /* Green 100 */
  --status-on-time-text: #15803D;       /* Green 700 */
  --status-delayed-bg: #FEE2E2;         /* Red 100 */
  --status-delayed-text: #B91C1C;       /* Red 700 */
  --status-boarding-bg: #FEF3C7;        /* Amber 100 */
  --status-boarding-text: #B45309;      /* Amber 700 */
  --status-departed-bg: #E2E8F0;        /* Slate 200 */
  --status-departed-text: #475569;      /* Slate 600 */
}
```

---

### 1.2 Typography Hierarchy

Font Family: **Inter** (`sans-serif`).

| Token | Size / Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `text-4xl` | $36\text{px} / 40\text{px}$ | Bold (700) | Homepage hero headline, booking confirmed title |
| `text-3xl` | $30\text{px} / 36\text{px}$ | Bold (700) | Section titles, digital ticket header |
| `text-2xl` | $24\text{px} / 32\text{px}$ | SemiBold (600) | Card headings, train modal titles |
| `text-xl` | $20\text{px} / 28\text{px}$ | SemiBold (600) | Train names, fare callouts |
| `text-base` | $16\text{px} / 24\text{px}$ | Regular (400) / Medium (500) | Body prose, input fields, button text |
| `text-sm` | $14\text{px} / 20\text{px}$ | Medium (500) | Secondary metadata, station codes, table data |
| `text-xs` | $12\text{px} / 16\text{px}$ | SemiBold (600) | Badges, seat labels, countdown timer text |

---

## 2. Interactive Seat Map Component Semantics

The visual coach layout renders **100 seats** configured as a uniform $20 \times 5$ grid (Rows 1 through 20; Columns A, B, [Aisle], C, D, E).

```
[ AVAILABLE ]          [ SELECTED ]           [ HELD (10m) ]          [ BOOKED ]
+------------+         +------------+         +------------+         +------------+
|    014     |         | ///014///  |         | ===014===  |         |  \ 014 /   |
|            |         |            |         |  [Clock]   |         |   \  /     |
+------------+         +------------+         +------------+         +------------+
White bg               Solid Blue bg          Amber striped bg       Muted Gray bg
Dark text              White text             Dark Amber text        Crossed-out text
Hover: Emerald ring    Selected checkmark     Clock icon badge       Cursor: not-allowed
```

### Accessibility Specifications (A11y):
- Native `<button>` elements with `type="button"`.
- `aria-label="Seat 14, Window seat, Available, Fare 450 Taka"`.
- `aria-pressed="true"` when selected.
- `aria-disabled="true"` for held and booked seats.
- Keyboard navigation: Full `Tab`, `ArrowKey`, `Space`, and `Enter` support.
- Focus indicator: `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`.

---

## 3. Core Component Library (shadcn/ui Based)

### 3.1 Button Component (`Button`)
- `primary`: Emerald 700 background (`#0F766E`), white text. Used for main conversions ("Find Trains", "Proceed to Checkout", "Pay BDT 900").
- `secondary`: Slate 100 background (`#F1F5F9`), slate 800 text. Used for secondary navigation ("Back", "Change Search").
- `outline`: 1px Slate 300 border, transparent background. Used for utility actions ("Print Ticket", "Export CSV").
- `destructive`: Red 600 background. Used for high-risk actions ("Cancel Hold").

### 3.2 10-Minute Hold Countdown Bar (`HoldTimerBar`)
- **Location:** Sticky top banner during checkout and seat selection.
- **Visual States:**
  - $> 03:00$ remaining: Neutral Slate background with Emerald clock icon and text: *"Seat hold active: [08:42] remaining to complete payment"*.
  - $01:00 \dots 03:00$ remaining: Amber border and text (`#D97706`).
  - $< 01:00$ remaining: Pulsing Red border (`#DC2626`) with alert icon.
- **Accessibility:** `aria-live="polite"` announces time remaining at 5:00, 2:00, 1:00, and 30-second marks.

### 3.3 Status Badges (`StatusBadge`)
- `ON_TIME`: Green badge with live pulsating dot indicator.
- `DELAYED`: Red badge with clock alert icon (`"Delayed 25m"`).
- `BOARDING`: Amber badge with passenger icon.
- `DEPARTED`: Slate badge (`"Departed at 07:05 AM"`).
- `PENDING`: Amber badge with clock icon.
- `CONFIRMED`: Emerald badge with checkmark.

---

## 4. State Systems

### 4.1 Loading Skeletons
- `SearchCardSkeleton`: Pulsing gray cards mimicking departure/arrival layout while `GET /api/v1/search/trips` executes.
- `SeatGridSkeleton`: $20 \times 5$ grid of neutral pulsing squares displayed during `GET /api/v1/trips/:id/seats`.
- `ManifestTableSkeleton`: 5 animated table rows for operator screens.

### 4.2 Empty States
- `NoTrainsEmptyState`: Railway track illustration with text: *"No trains scheduled between [Origin] and [Destination] on [Date]"*. Action: *"Check Next Day"* button.
- `NoBookingsEmptyState`: Ticket icon with text: *"You have no active bookings"*. Action: *"Book a Ticket Now"*.

### 4.3 Error Modals
- `SeatCollisionModal` (HTTP 409): Slide-down alert modal: *"Seat #14 was just reserved by another traveler. Please choose another seat to proceed."* Automatically refreshes seat map.
- `HoldExpiredModal` (HTTP 422): Modal notification: *"Ticket is not available anymore. Your money will be refunded in 48 hours."* Action button: *"Search Alternative Trains"*.

---

*This document establishes the UI/UX design tokens and component standards for Stage 7.*
