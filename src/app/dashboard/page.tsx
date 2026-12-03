import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Users } from "lucide-react";
import { getNavLinksForRole } from "@/lib/admin-nav";
import { getServerSession } from "@/lib/auth-session";
import { UserRole } from "@/shared/enums";

async function DashboardOverviewContent() {
  const session = await getServerSession();
  if (!session) {
    redirect("/signin");
  }

  const { user } = session;
  const roleLinks = getNavLinksForRole(user.role).filter(
    (item) => item.href !== "/dashboard"
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold capitalize text-[#059669]">
          {user.role} Workspace
        </span>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F2140]">
          Welcome, {user.name}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          {user.role === UserRole.ADMIN &&
            "Manage users, roles, stations, trains, routes, schedules, fares, bookings, and payments."}
          {user.role === UserRole.OPERATOR &&
            "Monitor assigned trains, view live schedules, and inspect passenger manifests."}
          {user.role === UserRole.PASSENGER &&
            "View your upcoming train bookings, seat reservations, and e-tickets."}
        </p>

        {user.role === UserRole.ADMIN && (
          <div className="mt-5">
            <Link
              href="/dashboard/users"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F2140] px-4 text-sm font-medium text-white transition-colors hover:bg-[#16305B]"
            >
              <Users className="size-4" />
              <span>Manage Users &amp; Roles</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roleLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-slate-200/90 bg-white p-5 transition-all hover:border-slate-300 hover:shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-[#0F2140] transition-colors group-hover:bg-[#0F2140] group-hover:text-white">
                  <Icon className="size-4" />
                </span>
                <span
                  className={
                    item.implemented
                      ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#059669]"
                      : "rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500"
                  }
                >
                  {item.implemented ? "Active" : "Planned"}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#0F2140]">
                {item.label}
              </h3>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200/90 bg-white p-6 text-sm text-slate-500">
          Loading workspace...
        </div>
      }
    >
      <DashboardOverviewContent />
    </Suspense>
  );
}
