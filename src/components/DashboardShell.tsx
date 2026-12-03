"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  LogOut,
  Menu,
  TrainFront,
  X,
} from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import {
  DASHBOARD_NAV_LINKS,
  getNavLinksForRole,
  isPathAllowedForRole,
} from "@/lib/admin-nav";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/auth-session";
import { cn } from "cn";

export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleLinks = getNavLinksForRole(user.role);
  const isAllowed = isPathAllowedForRole(pathname, user.role);

  useEffect(() => {
    if (!isAllowed) {
      router.replace("/dashboard");
    }
  }, [isAllowed, router]);

  const currentTitle =
    DASHBOARD_NAV_LINKS.find((item) => item.href === pathname)?.label ??
    "Dashboard";

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/signin");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative flex size-8 items-center justify-center rounded-lg bg-[#0F2140] text-white">
            <TrainFront className="size-4" />
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-[#059669] ring-2 ring-white"
            />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-[#0F2140]">
              Railway Express
            </span>
            <span className="block text-[11px] font-medium capitalize text-slate-500">
              {user.role} Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Role-Filtered Navigation Links */}
      <nav
        aria-label="Dashboard navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {user.role} Menu
        </p>
        {visibleLinks.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#0F2140] text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0F2140]"
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  isActive ? "text-emerald-400" : "text-slate-400"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="space-y-1 border-t border-slate-200/80 p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2140]"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Home</span>
        </Link>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2140]"
        >
          <LogOut className="size-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F2140]">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 bg-white md:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 md:hidden"
            >
              <Menu className="size-4.5" />
            </button>
            <h1 className="text-base font-semibold tracking-tight text-[#0F2140] sm:text-lg">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-1.5 pr-3 text-xs">
            <UserAvatar src={user.image} name={user.name} className="size-6" />
            <span className="hidden font-medium text-[#0F2140] sm:inline">
              {user.name}
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-[#059669]">
              {user.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isAllowed ? children : null}
        </main>
      </div>
    </div>
  );
}
