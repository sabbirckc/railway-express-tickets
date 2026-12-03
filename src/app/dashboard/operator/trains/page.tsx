"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus, RefreshCw, Sparkles, Trash2, TrainFront } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "cn";

interface OperatorTrain {
  _id: string;
  trainNumber: string;
  trainName: string;
  trainType: string;
  origin?: string;
  destination?: string;
  departureTime?: string;
  arrivalTime?: string;
  ticketPrice?: number;
  seatNumbers?: string;
  totalCoaches: number;
  totalSeats: number;
  isActive: boolean;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function OperatorTrainsPage() {
  const [trains, setTrains] = useState<OperatorTrain[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingDummy, setIsCreatingDummy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateDummy = async () => {
    setError(null);
    setIsCreatingDummy(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/trains/dummy`, {
        method: "POST",
        credentials: "include",
      });
      const json = (await res.json()) as {
        data?: OperatorTrain;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to create dummy train");
      }
      if (json.data) {
        setTrains((prev) => [json.data as OperatorTrain, ...prev]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create dummy train"
      );
    } finally {
      setIsCreatingDummy(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE}/api/v1/trains`, {
      credentials: "include",
    })
      .then(async (res) => {
        const json = (await res.json()) as {
          data?: OperatorTrain[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error ?? "Failed to load trains");
        }
        return json.data ?? [];
      })
      .then((data) => {
        if (!cancelled) {
          setTrains(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load trains"
          );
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
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="secondary" className="mb-2 bg-emerald-50 text-[#059669]">
              Operator Fleet
            </Badge>
            <CardTitle className="text-xl text-[#0F2140]">My Trains</CardTitle>
            <CardDescription className="mt-1">
              View and manage the trains you have created.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isCreatingDummy}
              onClick={() => void handleCreateDummy()}
              className="h-10 gap-2 rounded-xl border-emerald-200 bg-emerald-50/70 px-4 text-sm font-medium text-[#059669] hover:bg-emerald-100/80"
            >
              <Sparkles className="size-4" />
              <span>
                {isCreatingDummy ? "Creating..." : "Create Dummy Train"}
              </span>
            </Button>

            <Link
              href="/dashboard/operator/trains/new"
              className={cn(
                buttonVariants({ variant: "default", size: "default" }),
                "h-10 gap-2 rounded-xl bg-[#059669] px-4 text-sm font-medium text-white hover:bg-[#047857]"
              )}
            >
              <Plus className="size-4" />
              <span>New Train</span>
            </Link>
          </div>
        </CardHeader>
      </Card>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Trains List */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
              <RefreshCw className="size-4 animate-spin" />
              <span>Loading trains...</span>
            </div>
          ) : trains.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <TrainFront className="size-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#0F2140]">
                No trains created yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Click &ldquo;New Train&rdquo; to register your first train.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Train</th>
                    <th className="px-5 py-3.5">Destination &amp; Time</th>
                    <th className="px-5 py-3.5">Price &amp; Seats</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trains.map((train) => (
                    <tr key={train._id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 items-center justify-center rounded-lg bg-[#0F2140] text-xs font-semibold text-white">
                            {train.trainNumber}
                          </span>
                          <div>
                            <p className="font-medium text-[#0F2140]">
                              {train.trainName}
                            </p>
                            <Badge variant="outline" className="mt-1 text-[10px] font-medium">
                              {train.trainType}
                            </Badge>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <p className="font-medium text-[#0F2140]">
                          {train.origin ?? "Dhaka"} &rarr; {train.destination ?? "—"}
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          {train.departureTime ?? "—"} &ndash; {train.arrivalTime ?? "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <p className="font-semibold text-[#059669]">
                          ৳{train.ticketPrice ?? 450}
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          Seats: {train.seatNumbers ?? `1 - ${train.totalSeats}`}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={train.isActive ? "secondary" : "outline"}
                          className={
                            train.isActive
                              ? "bg-emerald-50 text-[#059669]"
                              : "text-slate-500"
                          }
                        >
                          {train.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled
                            title="View details coming soon"
                            className="gap-1.5"
                          >
                            <Eye className="size-3.5" />
                            <span>View</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled
                            title="Edit train coming soon"
                            className="gap-1.5"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled
                            title="Delete train coming soon"
                            className="gap-1.5"
                          >
                            <Trash2 className="size-3.5" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
