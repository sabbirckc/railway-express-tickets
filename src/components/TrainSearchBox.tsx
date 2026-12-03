"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeftRight,
  Calendar,
  MapPin,
  Minus,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export const STATIONS = [
  "Dhaka (Kamalapur)",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Cox's Bazar",
] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export interface TrainSearchValues {
  from: string;
  to: string;
  date: string;
  passengers: number;
}

interface TrainSearchBoxProps {
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
  initialPassengers?: number;
  className?: string;
  onSearch?: (values: TrainSearchValues) => void;
}

export function TrainSearchBox({
  initialFrom = STATIONS[0],
  initialTo = STATIONS[1],
  initialDate = "2026-12-03",
  initialPassengers = 1,
  className,
  onSearch,
}: TrainSearchBoxProps) {
  const router = useRouter();

  const [fromStation, setFromStation] = useState<string>(initialFrom);
  const [toStation, setToStation] = useState<string>(initialTo);
  const [journeyDate, setJourneyDate] = useState<string>(initialDate);
  const [passengers, setPassengers] = useState<number>(
    Math.min(10, Math.max(1, initialPassengers))
  );
  const [swapCount, setSwapCount] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSwap = () => {
    setSwapCount((c) => c + 1);
    setFromStation(toStation);
    setToStation(fromStation);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedFrom = fromStation.trim();
    const trimmedTo = toStation.trim();

    if (
      trimmedFrom &&
      trimmedTo &&
      trimmedFrom.toLowerCase() === trimmedTo.toLowerCase()
    ) {
      setErrorMessage(
        "Please enter different stations for origin and destination."
      );
      return;
    }
    setErrorMessage(null);
    onSearch?.({
      from: trimmedFrom,
      to: trimmedTo,
      date: journeyDate,
      passengers,
    });
    const params = new URLSearchParams({
      from: trimmedFrom,
      to: trimmedTo,
      date: journeyDate,
      passengers: String(passengers),
    });
    router.push(`/search?${params.toString()}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15, ease: EASE_OUT }}
      className={cn(
        "rounded-2xl border border-slate-200/90 bg-white p-3 shadow-[0_20px_50px_rgba(15,33,64,0.08)] sm:p-4",
        className
      )}
    >
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-2 md:grid-cols-12 md:items-center md:gap-0"
      >
        {/* From Station */}
        <div className="rounded-xl px-3 py-2 transition-colors hover:bg-slate-50/80 md:col-span-3 md:border-r md:border-slate-200/80 md:pr-3">
          <label
            htmlFor="from-station"
            className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            <MapPin className="size-3 text-[#0F2140]" />
            From Station
          </label>
          <div className="flex items-center gap-1">
            <input
              id="from-station"
              type="text"
              list="station-suggestions"
              value={fromStation}
              onChange={(e) => setFromStation(e.target.value)}
              placeholder="Any origin (e.g. Dhaka)"
              className="w-full bg-transparent text-sm font-semibold text-[#0F2140] placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
            />
            {fromStation && (
              <button
                type="button"
                onClick={() => setFromStation("")}
                aria-label="Clear origin station"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex items-center justify-center py-1 md:col-span-1 md:py-0">
          <motion.button
            type="button"
            onClick={handleSwap}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Swap origin and destination stations"
            className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs transition-colors hover:border-[#0F2140] hover:text-[#0F2140] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2140]/30"
          >
            <motion.span
              animate={{ rotate: swapCount * 180 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="inline-flex"
            >
              <ArrowLeftRight className="size-4" />
            </motion.span>
          </motion.button>
        </div>

        {/* To Station */}
        <div className="rounded-xl px-3 py-2 transition-colors hover:bg-slate-50/80 md:col-span-3 md:border-r md:border-slate-200/80 md:pr-3">
          <label
            htmlFor="to-station"
            className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            <MapPin className="size-3 text-[#059669]" />
            To Station
          </label>
          <div className="flex items-center gap-1">
            <input
              id="to-station"
              type="text"
              list="station-suggestions"
              value={toStation}
              onChange={(e) => setToStation(e.target.value)}
              placeholder="Any destination (e.g. Chattogram)"
              className="w-full bg-transparent text-sm font-semibold text-[#0F2140] placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
            />
            {toStation && (
              <button
                type="button"
                onClick={() => setToStation("")}
                aria-label="Clear destination station"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <datalist id="station-suggestions">
          {STATIONS.map((station) => (
            <option key={station} value={station} />
          ))}
        </datalist>

        {/* Journey Date */}
        <div className="rounded-xl px-3 py-2 transition-colors hover:bg-slate-50/80 md:col-span-2 md:border-r md:border-slate-200/80 md:px-4">
          <label
            htmlFor="journey-date"
            className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            <Calendar className="size-3 text-slate-500" />
            Journey Date
          </label>
          <input
            id="journey-date"
            type="date"
            value={journeyDate}
            onChange={(e) => setJourneyDate(e.target.value)}
            required
            className="w-full cursor-pointer bg-transparent text-sm font-semibold text-[#0F2140] focus:outline-none"
          />
        </div>

        {/* Passenger Count */}
        <div className="rounded-xl px-3 py-2 transition-colors hover:bg-slate-50/80 md:col-span-1 md:px-3">
          <label
            htmlFor="passenger-count"
            className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            <Users className="size-3 text-slate-500" />
            Seats
          </label>
          <div id="passenger-count" className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={() => setPassengers((p) => Math.max(1, p - 1))}
              aria-label="Decrease passengers"
              disabled={passengers <= 1}
              className="inline-flex size-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              <Minus className="size-3" />
            </button>
            <span className="min-w-4 text-center text-sm font-semibold text-[#0F2140]">
              {passengers}
            </span>
            <button
              type="button"
              onClick={() => setPassengers((p) => Math.min(10, p + 1))}
              aria-label="Increase passengers"
              disabled={passengers >= 10}
              className="inline-flex size-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              <Plus className="size-3" />
            </button>
          </div>
        </div>

        {/* Search Trains Button */}
        <div className="pt-1 md:col-span-2 md:pl-3 md:pt-0">
          <Button
            type="submit"
            className="h-12 w-full rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#047857] active:scale-[0.98]"
          >
            <Search className="size-4" />
            <span>Search Trains</span>
          </Button>
        </div>
      </form>

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            role="alert"
            className="mt-3 flex items-center justify-between rounded-xl border border-red-200 bg-red-50/80 px-4 py-2.5 text-sm text-red-700"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
