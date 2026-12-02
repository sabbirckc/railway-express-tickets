"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, Search, Shield, UserCheck, Users } from "lucide-react";
import { UserAvatar } from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { UserRole } from "@/shared/enums";
import { cn } from "cn";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  role: UserRole;
  createdAt: string | null;
}

const ROLE_OPTIONS: readonly { value: UserRole; label: string }[] = [
  { value: UserRole.PASSENGER, label: "Passenger" },
  { value: UserRole.OPERATOR, label: "Operator" },
  { value: UserRole.ADMIN, label: "Admin" },
];

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  passenger: "bg-slate-100 text-slate-700",
  operator: "bg-blue-50 text-blue-700",
  admin: "bg-emerald-50 text-[#059669]",
};

export default function UsersRolesPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter) params.set("role", roleFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const json = (await res.json()) as { data?: AdminUser[]; error?: string };

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to load users");
      }

      setUsers(json.data ?? []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load users",
      });
    } finally {
      setIsLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (roleFilter) params.set("role", roleFilter);

    fetch(`/api/admin/users?${params.toString()}`)
      .then(async (res) => {
        const json = (await res.json()) as { data?: AdminUser[]; error?: string };
        if (!res.ok) {
          throw new Error(json.error ?? "Failed to load users");
        }
        return json.data ?? [];
      })
      .then((data) => {
        if (!cancelled) {
          setUsers(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({
            type: "error",
            message: err instanceof Error ? err.message : "Failed to load users",
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [search, roleFilter]);

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    setUpdatingId(userId);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });

      const json = (await res.json()) as {
        data?: { id: string; email: string; role: UserRole };
        error?: string;
      };

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to update role");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
      );
      setFeedback({
        type: "success",
        message: `Updated ${json.data?.email ?? "user"} role to ${nextRole}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to update role",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#059669]">
            <Shield className="size-3.5" />
            <span>Role Assignment</span>
          </div>
          <h2 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0F2140]">
            Users &amp; Roles
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Assign or update user roles between{" "}
            <span className="font-medium text-[#0F2140]">Passenger</span>,{" "}
            <span className="font-medium text-[#0F2140]">Operator</span>, and{" "}
            <span className="font-medium text-[#0F2140]">Admin</span>.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void loadUsers()}
          disabled={isLoading}
          className="h-9 gap-2 self-start rounded-lg border-slate-200 text-sm font-medium text-[#0F2140] sm:self-auto"
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-sm text-[#0F2140] focus:border-[#0F2140] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {[{ value: "", label: "All" }, ...ROLE_OPTIONS].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setRoleFilter(opt.value)}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                roleFilter === opt.value
                  ? "bg-[#0F2140] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#0F2140]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={cn(
            "flex items-center justify-between rounded-xl border px-4 py-3 text-sm",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-[#0F2140]"
              : "border-red-200 bg-red-50 text-red-700"
          )}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" && (
              <Check className="size-4 text-[#059669]" />
            )}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <RefreshCw className="size-4 animate-spin" />
            <span>Loading users...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Users className="size-5" />
            </span>
            <p className="mt-3 text-sm font-medium text-[#0F2140]">No users found</p>
            <p className="mt-1 text-xs text-slate-500">
              Users who sign up via /signup will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Current Role</th>
                  <th className="px-5 py-3.5">Assign Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const isUpdating = updatingId === user.id;
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={user.image}
                            name={user.name}
                            className="size-9"
                          />
                          <div>
                            <p className="font-medium text-[#0F2140]">
                              {user.name || "Unnamed User"}
                            </p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {user.phone ?? "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                            ROLE_BADGE_STYLES[user.role] ?? ROLE_BADGE_STYLES.passenger
                          )}
                        >
                          <UserCheck className="size-3" />
                          {user.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                          {ROLE_OPTIONS.map((opt) => {
                            const active = user.role === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={isUpdating || active}
                                onClick={() => void handleRoleChange(user.id, opt.value)}
                                className={cn(
                                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-default",
                                  active
                                    ? "bg-[#0F2140] text-white shadow-2xs"
                                    : "text-slate-600 hover:bg-white hover:text-[#0F2140] disabled:opacity-50"
                                )}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
