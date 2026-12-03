import {
  BadgeDollarSign,
  CalendarClock,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  MapPin,
  Route,
  Ticket,
  TrainFront,
  Users,
  type LucideIcon,
} from "lucide-react";
import { UserRole } from "@/shared/enums";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: readonly UserRole[];
  implemented?: boolean;
}

export const DASHBOARD_NAV_LINKS: readonly DashboardNavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: [UserRole.ADMIN, UserRole.OPERATOR, UserRole.PASSENGER],
    implemented: true,
  },
  // Passenger links
  {
    label: "Browse Trains",
    href: "/trains",
    icon: TrainFront,
    roles: [UserRole.PASSENGER],
    implemented: true,
  },
  {
    label: "My Bookings",
    href: "/dashboard/my-bookings",
    icon: Ticket,
    roles: [UserRole.PASSENGER],
  },
  {
    label: "My Tickets",
    href: "/dashboard/my-tickets",
    icon: ClipboardList,
    roles: [UserRole.PASSENGER],
  },
  // Operator links
  {
    label: "Assigned Trains",
    href: "/dashboard/operator/trains",
    icon: TrainFront,
    roles: [UserRole.OPERATOR],
    implemented: true,
  },
  {
    label: "Assigned Schedules",
    href: "/dashboard/operator/schedules",
    icon: CalendarClock,
    roles: [UserRole.OPERATOR],
  },
  {
    label: "Passenger Manifests",
    href: "/dashboard/operator/manifests",
    icon: ClipboardList,
    roles: [UserRole.OPERATOR],
  },
  // Admin links
  {
    label: "Users & Roles",
    href: "/dashboard/users",
    icon: Users,
    roles: [UserRole.ADMIN],
    implemented: true,
  },
  {
    label: "Stations",
    href: "/dashboard/stations",
    icon: MapPin,
    roles: [UserRole.ADMIN],
  },
  {
    label: "Trains & Seats",
    href: "/dashboard/trains",
    icon: TrainFront,
    roles: [UserRole.ADMIN],
  },
  {
    label: "Routes",
    href: "/dashboard/routes",
    icon: Route,
    roles: [UserRole.ADMIN],
  },
  {
    label: "Schedules",
    href: "/dashboard/schedules",
    icon: CalendarClock,
    roles: [UserRole.ADMIN],
  },
  {
    label: "Fares",
    href: "/dashboard/fares",
    icon: BadgeDollarSign,
    roles: [UserRole.ADMIN],
  },
  {
    label: "Bookings",
    href: "/dashboard/bookings",
    icon: Ticket,
    roles: [UserRole.ADMIN],
  },
  {
    label: "Payments",
    href: "/dashboard/payments",
    icon: CreditCard,
    roles: [UserRole.ADMIN],
  },
];

export function getNavLinksForRole(role: UserRole): DashboardNavItem[] {
  return DASHBOARD_NAV_LINKS.filter((item) => item.roles.includes(role));
}

export function isPathAllowedForRole(pathname: string, role: UserRole): boolean {
  const matched = DASHBOARD_NAV_LINKS.find(
    (item) =>
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`))
  );
  if (!matched) {
    return pathname === "/dashboard";
  }
  return matched.roles.includes(role);
}
