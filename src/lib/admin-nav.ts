import {
  BadgeDollarSign,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  MapPin,
  Route,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react";

export const ADMIN_NAV_LINKS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Users & Roles", href: "/dashboard/users", icon: Users },
  { label: "Stations", href: "/dashboard/stations", icon: MapPin },
  { label: "Trains & Seats", href: "/dashboard/trains", icon: TrainFront },
  { label: "Routes", href: "/dashboard/routes", icon: Route },
  { label: "Schedules", href: "/dashboard/schedules", icon: CalendarClock },
  { label: "Fares", href: "/dashboard/fares", icon: BadgeDollarSign },
  { label: "Bookings", href: "/dashboard/bookings", icon: Ticket },
  { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
] as const;
