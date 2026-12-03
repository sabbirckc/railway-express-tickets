"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Armchair,
  Clock,
  MapPin,
  RefreshCw,
  Search,
  TrainFront,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

interface PublicTrain {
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

const TRAIN_TYPE_FILTERS = [
  "ALL",
  "INTERCITY",
  "MAIL_EXPRESS",
  "COMMUTER",
  "SPECIAL",
] as const;

export default function PassengerTrainsPage() {
  const [trains, setTrains] = useState<PublicTrain[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] =
    useState<(typeof TRAIN_TYPE_FILTERS)[number]>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/trains")
      .then(async (res) => {
        const json = (await res.json()) as {
          data?: PublicTrain[];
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

  const filteredTrains = useMemo(() => {
    const query = search.trim().toLowerCase();
    return trains.filter((train) => {
      const matchesType =
        typeFilter === "ALL" || train.trainType === typeFilter;
      const matchesQuery =
        !query ||
        train.trainName.toLowerCase().includes(query) ||
        train.trainNumber.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [trains, search, typeFilter]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F2140]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge
              variant="secondary"
              className="mb-2.5 bg-emerald-50 text-[#059669]"
            >
              Active Fleet
            </Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-[#0F2140]">
              Available Trains
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Browse active intercity and commuter trains, capacities, and service
              tiers.
            </p>
          </div>

          <Link
            href="/#home"
            className={cn(
              buttonVariants({ variant: "default", size: "default" }),
              "h-10 gap-2 self-start rounded-xl bg-[#0F2140] px-4 text-sm font-medium text-white hover:bg-[#16305B] sm:self-auto"
            )}
          >
            <span>Search Routes</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Search & Filter Bar */}
        <Card className="mt-6">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by train name or number (e.g. 701, Suborno)..."
                className="h-10 pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {TRAIN_TYPE_FILTERS.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                    typeFilter === type
                      ? "bg-[#0F2140] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#0F2140]"
                  )}
                >
                  {type === "ALL" ? "All Types" : type.replace("_", " ")}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Trains Grid */}
        {isLoading ? (
          <div className="mt-10 flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <RefreshCw className="size-4 animate-spin" />
            <span>Loading available trains...</span>
          </div>
        ) : filteredTrains.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <TrainFront className="size-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#0F2140]">
                No matching trains found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try adjusting your search or filter criteria.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTrains.map((train) => (
              <Card
                key={train._id}
                className="transition-all hover:border-slate-300 hover:shadow-sm"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-[#0F2140] text-xs font-semibold text-white">
                      #{train.trainNumber}
                    </span>
                    <Badge
                      variant="secondary"
                      className="bg-emerald-50 text-[#059669]"
                    >
                      Active
                    </Badge>
                  </div>
                  <CardTitle className="mt-3 text-lg text-[#0F2140]">
                    {train.trainName}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-[#059669]" />
                    <span>
                      {train.origin ?? "Dhaka (Kamalapur)"} &rarr;{" "}
                      {train.destination ?? "Chattogram"}
                    </span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5 text-slate-400" />
                      {train.departureTime ?? "07:00 AM"} &ndash;{" "}
                      {train.arrivalTime ?? "12:30 PM"}
                    </span>
                    <span className="text-sm font-semibold text-[#059669]">
                      ৳{train.ticketPrice ?? 450}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <Badge variant="outline" className="font-medium">
                      {train.trainType.replace("_", " ")}
                    </Badge>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2140]">
                      <Armchair className="size-3.5 text-[#059669]" />
                      Seats {train.seatNumbers ?? `1 - ${train.totalSeats}`}
                    </span>
                  </div>

                  <Link
                    href="/#home"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "default" }),
                      "h-9 w-full justify-center gap-2 rounded-lg text-xs font-semibold text-[#0F2140]"
                    )}
                  >
                    <span>Book Ticket</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
