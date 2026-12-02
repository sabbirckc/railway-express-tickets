import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { ADMIN_NAV_LINKS } from "@/lib/admin-nav";

export default function DashboardOverviewPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#059669]">
          Admin Workspace
        </span>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F2140]">
          Railway Express Control Center
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Manage users, roles, stations, trains, routes, schedules, fares, bookings, and
          payments from one place.
        </p>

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
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_NAV_LINKS.filter((item) => item.href !== "/dashboard").map((item) => {
          const Icon = item.icon;
          const isReady = item.href === "/dashboard/users";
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
                    isReady
                      ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#059669]"
                      : "rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500"
                  }
                >
                  {isReady ? "Active" : "Planned"}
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
