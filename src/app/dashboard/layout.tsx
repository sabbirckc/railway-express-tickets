import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Note: Route protection for admin-only access will be added in a future step.
  return <DashboardShell>{children}</DashboardShell>;
}
