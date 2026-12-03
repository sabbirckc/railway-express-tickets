"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, Menu, TrainFront, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { UserAvatar } from "@/components/UserAvatar";
import { authClient } from "@/lib/auth-client";
import { cn } from "cn";

const PUBLIC_NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Trains", href: "/trains" },
  { label: "Routes", href: "/#routes" },
  { label: "About", href: "/#about" },
] as const;

export function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const navItems = session?.user
    ? [...PUBLIC_NAV_ITEMS, { label: "Dashboard", href: "/dashboard" }]
    : PUBLIC_NAV_ITEMS;

  const [activeItem, setActiveItem] = useState<string>("Home");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await authClient.signOut();
    setMobileOpen(false);
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setActiveItem("Home")}
          className="group flex items-center gap-2.5 focus-visible:outline-none"
        >
          <span className="relative flex size-9 items-center justify-center rounded-lg bg-[#0F2140] text-white shadow-xs transition-transform duration-200 group-hover:scale-[1.03] group-hover:bg-[#16305B]">
            <TrainFront className="size-4.5" strokeWidth={2} />
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-[#059669] ring-2 ring-white"
            />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[#0F2140]">
            Railway Express
          </span>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-slate-50/70 p-1 md:flex"
        >
          {navItems.map((item) => {
            const isActive = activeItem === item.label;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setActiveItem(item.label)}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "text-[#0F2140]"
                    : "text-slate-600 hover:text-[#0F2140]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-xs ring-1 ring-slate-200/70"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions (Desktop) */}
        <div className="hidden items-center gap-2.5 md:flex">
          {!isPending && session?.user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-1.5 pr-3 text-xs">
                <UserAvatar
                  src={session.user.image}
                  name={session.user.name}
                  className="size-6"
                />
                <span className="font-medium text-[#0F2140]">
                  {session.user.name}
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-[#059669]">
                  {session.user.role ?? "passenger"}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleSignOut}
                className="h-9 gap-1.5 rounded-lg border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0F2140]"
              >
                <LogOut className="size-3.5" />
                <span>Sign Out</span>
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "default" }),
                  "h-9 px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0F2140]"
                )}
              >
                Login
              </Link>
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ variant: "default", size: "default" }),
                  "h-9 rounded-lg bg-[#0F2140] px-4 text-sm font-medium text-white shadow-xs transition-all hover:bg-[#16305B] active:scale-[0.98]"
                )}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0F2140] md:hidden"
        >
          {mobileOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-200/80 bg-white md:hidden"
          >
            <div className="px-4 pb-5 pt-3">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const isActive = activeItem === item.label;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => {
                        setActiveItem(item.label);
                        setMobileOpen(false);
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-slate-100 text-[#0F2140]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#0F2140]"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="size-1.5 rounded-full bg-[#059669]" />
                      )}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
                {!isPending && session?.user ? (
                  <>
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          src={session.user.image}
                          name={session.user.name}
                        />
                        <span className="font-medium text-[#0F2140]">
                          {session.user.name}
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold capitalize text-[#059669]">
                        {session.user.role ?? "passenger"}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSignOut}
                      className="h-10 w-full justify-center gap-2 border-slate-200 text-sm font-medium text-[#0F2140]"
                    >
                      <LogOut className="size-4" />
                      <span>Sign Out</span>
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/signin"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "default" }),
                        "h-10 w-full justify-center border-slate-200 text-sm font-medium text-[#0F2140]"
                      )}
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "default", size: "default" }),
                        "h-10 w-full justify-center rounded-lg bg-[#0F2140] text-sm font-medium text-white hover:bg-[#16305B]"
                      )}
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
