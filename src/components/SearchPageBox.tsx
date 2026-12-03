"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Armchair,
  ArrowRight,
  Clock,
  MapPin,
  RefreshCw,
  TrainFront,
} from "lucide-react";
import { STATIONS, TrainSearchBox } from "@/components/TrainSearchBox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SearchTrainResult {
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

export function SearchPageBox() {
  const searchParams = useSearchParams();

  const hasSearchQuery =
    searchParams.has("from") ||
    searchParams.has("to") ||
    searchParams.has("date") ||
    searchParams.has("passengers");

  const from = searchParams.get("from") || STATIONS[0];
  const to = searchParams.get("to") || STATIONS[1];
  const date = searchParams.get("date") || "2026-12-03";
  const parsedPassengers = Number(searchParams.get("passengers"));
  const passengers =
    Number.isInteger(parsedPassengers) && parsedPassengers >= 1
      ? parsedPassengers
      : 1;

  const [trains, setTrains] = useState<SearchTrainResult[]>([]);
  const [hasSearched, setHasSearched] = useState(hasSearchQuery);
  const [isLoading, setIsLoading] = useState(hasSearchQuery);
  const [error, setError] = useState<string | null>(null);

  const loadAllTrains = useCallback(async () => {
    setHasSearched(true);
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/trains");
      const json = (await res.json()) as {
        data?: SearchTrainResult[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to load trains");
      }
      setTrains(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load trains");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasSearchQuery) return;
    let cancelled = false;

    fetch("/api/trains")
      .then(async (res) => {
        const json = (await res.json()) as {
          data?: SearchTrainResult[];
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
          setHasSearched(true);
          setError(null);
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
  }, [hasSearchQuery, from, to, date, passengers]);

  return (
    <div className="space-y-8">
      <TrainSearchBox
        key={`${from}-${to}-${date}-${passengers}`}
        initialFrom={from}
        initialTo={to}
        initialDate={date}
        initialPassengers={passengers}
        onSearch={() => void loadAllTrains()}
      />

      {!hasSearched ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <TrainFront className="size-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#0F2140]">
              Click &ldquo;Search Trains&rdquo; to load trains
            </p>
            <p className="mt-1 text-xs text-slate-500">
              All available trains and the total count will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Total Train Count Banner */}
          <Card className="border-emerald-200/80 bg-white">
            <CardContent className="flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
                  <TrainFront className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Total Trains Loaded
                  </p>
                  <p className="text-2xl font-semibold text-[#0F2140]">
                    {isLoading ? "Loading..." : trains.length}
                  </p>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="bg-emerald-50 text-xs font-semibold text-[#059669]"
              >
                All Trains
              </Badge>
            </CardContent>
          </Card>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
              <RefreshCw className="size-4 animate-spin" />
              <span>Loading all trains...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {trains.map((train) => {
                const unitPrice = train.ticketPrice ?? 450;
                return (
                  <Card
                    key={train._id}
                    className="transition-all hover:border-slate-300 hover:shadow-sm"
                  >
                    <CardHeader className="flex flex-col gap-4 pb-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3.5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2140] text-xs font-semibold text-white">
                          #{train.trainNumber}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <CardTitle className="text-base text-[#0F2140] sm:text-lg">
                              {train.trainName}
                            </CardTitle>
                            <Badge variant="outline" className="text-[11px] font-medium">
                              {train.trainType.replace("_", " ")}
                            </Badge>
                          </div>
                          <CardDescription className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className="inline-flex items-center gap-1 text-[#0F2140]">
                              <MapPin className="size-3.5 text-[#059669]" />
                              {train.origin ?? "Dhaka (Kamalapur)"} &rarr;{" "}
                              {train.destination ?? "Chattogram"}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3.5 text-slate-400" />
                              {train.departureTime ?? "07:00 AM"} &ndash;{" "}
                              {train.arrivalTime ?? "12:30 PM"}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Armchair className="size-3.5 text-[#059669]" />
                              Seats {train.seatNumbers ?? `1 - ${train.totalSeats}`}
                            </span>
                          </CardDescription>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <p className="text-lg font-semibold text-[#059669]">
                          ৳{unitPrice}
                        </p>
                        <Button
                          type="button"
                          className="h-9 gap-1.5 rounded-lg bg-[#0F2140] px-4 text-xs font-semibold text-white hover:bg-[#16305B]"
                        >
                          <span>Select Seats</span>
                          <ArrowRight className="size-3.5" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
