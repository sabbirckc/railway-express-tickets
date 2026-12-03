"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Armchair,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  MapPin,
  RefreshCw,
  TrainFront,
  Users,
} from "lucide-react";
import {
  STATIONS,
  TrainSearchBox,
  type TrainSearchValues,
} from "@/components/TrainSearchBox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "cn";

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

  const from = searchParams.has("from")
    ? (searchParams.get("from") ?? "")
    : STATIONS[0];
  const to = searchParams.has("to")
    ? (searchParams.get("to") ?? "")
    : STATIONS[1];
  const date = searchParams.get("date") || "2026-12-03";
  const parsedPassengers = Number(searchParams.get("passengers"));
  const passengers =
    Number.isInteger(parsedPassengers) && parsedPassengers >= 1
      ? parsedPassengers
      : 1;

  const [trains, setTrains] = useState<SearchTrainResult[]>([]);
  const [selectedTrainId, setSelectedTrainId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(hasSearchQuery);
  const [isLoading, setIsLoading] = useState(hasSearchQuery);
  const [error, setError] = useState<string | null>(null);

  const selectedTrain =
    trains.find((train) => train._id === selectedTrainId) ?? null;

  const loadFilteredTrains = useCallback(async (values: TrainSearchValues) => {
    setHasSearched(true);
    setIsLoading(true);
    setError(null);
    setSelectedTrainId(null);

    try {
      const params = new URLSearchParams({
        from: values.from,
        to: values.to,
        passengers: String(values.passengers),
      });
      const res = await fetch(`/api/trains?${params.toString()}`);
      const json = (await res.json()) as {
        data?: SearchTrainResult[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to search trains");
      }
      setTrains(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to search trains");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasSearchQuery) return;
    let cancelled = false;

    const params = new URLSearchParams({
      from,
      to,
      passengers: String(passengers),
    });

    fetch(`/api/trains?${params.toString()}`)
      .then(async (res) => {
        const json = (await res.json()) as {
          data?: SearchTrainResult[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(json.error ?? "Failed to search trains");
        }
        return json.data ?? [];
      })
      .then((data) => {
        if (!cancelled) {
          setTrains(data);
          setSelectedTrainId(null);
          setHasSearched(true);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to search trains"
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
        onSearch={(values) => void loadFilteredTrains(values)}
      />

      {!hasSearched ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <TrainFront className="size-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#0F2140]">
              Click &ldquo;Search Trains&rdquo; to find matching trains
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Select your origin, destination, date, and seats above.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Filtered Train Count Banner */}
          <Card className="border-emerald-200/80 bg-white">
            <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-[#059669]">
                  <TrainFront className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Matching Trains Found
                  </p>
                  <p className="text-2xl font-semibold text-[#0F2140]">
                    {isLoading ? "Searching..." : trains.length}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2140]">
                  <MapPin className="size-3.5 text-[#059669]" />
                  {from || "Any Origin"} &rarr; {to || "Any Destination"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-slate-400" />
                  {date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5 text-slate-400" />
                  {passengers} {passengers === 1 ? "seat" : "seats"}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Selected Train Summary */}
          {selectedTrain && (
            <Card className="border-[#059669] bg-emerald-50/40 shadow-sm">
              <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-[#059669] text-white">
                      Selected Train
                    </Badge>
                    <span className="text-xs font-semibold text-slate-500">
                      #{selectedTrain.trainNumber}
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-[#0F2140]">
                    {selectedTrain.trainName}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>
                      {selectedTrain.origin ?? "Dhaka (Kamalapur)"} &rarr;{" "}
                      {selectedTrain.destination ?? "Chattogram"}
                    </span>
                    <span>
                      {selectedTrain.departureTime ?? "07:00 AM"} &ndash;{" "}
                      {selectedTrain.arrivalTime ?? "12:30 PM"}
                    </span>
                    <span>{date}</span>
                    <span>
                      {passengers} {passengers === 1 ? "seat" : "seats"} &bull;{" "}
                      <strong className="text-[#059669]">
                        ৳{(selectedTrain.ticketPrice ?? 450) * passengers}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedTrainId(null)}
                    className="h-9 rounded-lg text-xs"
                  >
                    Change
                  </Button>
                  <Button
                    type="button"
                    className="h-9 gap-1.5 rounded-lg bg-[#059669] px-4 text-xs font-semibold text-white hover:bg-[#047857]"
                  >
                    <span>Continue to Seats</span>
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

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
              <span>Searching matching trains...</span>
            </div>
          ) : trains.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center px-4 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <TrainFront className="size-6" />
                </span>
                <p className="mt-3 text-sm font-semibold text-[#0F2140]">
                  No trains found for {from || "Any Origin"} &rarr;{" "}
                  {to || "Any Destination"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Try another route or adjust your seat count.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {trains.map((train) => {
                const unitPrice = train.ticketPrice ?? 450;
                const totalPrice = unitPrice * passengers;
                const isSelected = selectedTrainId === train._id;

                return (
                  <Card
                    key={train._id}
                    onClick={() => setSelectedTrainId(train._id)}
                    className={cn(
                      "cursor-pointer transition-all hover:border-slate-300 hover:shadow-sm",
                      isSelected &&
                        "border-[#059669] ring-2 ring-[#059669]/20"
                    )}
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
                            {isSelected && (
                              <Badge className="bg-emerald-50 text-[11px] text-[#059669]">
                                Selected
                              </Badge>
                            )}
                          </div>
                          <CardDescription className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className="inline-flex items-center gap-1 font-medium text-[#0F2140]">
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
                              {train.totalCoaches} coaches &bull; Seats{" "}
                              {train.seatNumbers ?? `1 - ${train.totalSeats}`}
                            </span>
                          </CardDescription>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <div className="text-left sm:text-right">
                          <p className="text-lg font-semibold text-[#059669]">
                            ৳{totalPrice}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            ৳{unitPrice} / seat
                            {passengers > 1 ? ` × ${passengers}` : ""}
                          </p>
                        </div>
                        <Button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTrainId(train._id);
                          }}
                          className={cn(
                            "h-9 gap-1.5 rounded-lg px-4 text-xs font-semibold text-white",
                            isSelected
                              ? "bg-[#059669] hover:bg-[#047857]"
                              : "bg-[#0F2140] hover:bg-[#16305B]"
                          )}
                        >
                          {isSelected ? (
                            <>
                              <Check className="size-3.5" />
                              <span>Selected</span>
                            </>
                          ) : (
                            <>
                              <span>Select Train</span>
                              <ArrowRight className="size-3.5" />
                            </>
                          )}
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
