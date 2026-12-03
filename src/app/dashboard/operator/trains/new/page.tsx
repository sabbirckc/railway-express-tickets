"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles, TrainFront } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const TRAIN_TYPES = [
  "INTERCITY",
  "MAIL_EXPRESS",
  "COMMUTER",
  "SPECIAL",
] as const;

export default function NewTrainPage() {
  const router = useRouter();

  const [trainNumber, setTrainNumber] = useState("");
  const [trainName, setTrainName] = useState("");
  const [trainType, setTrainType] = useState<(typeof TRAIN_TYPES)[number]>("INTERCITY");
  const [origin, setOrigin] = useState("Dhaka (Kamalapur)");
  const [destination, setDestination] = useState("");
  const [departureTime, setDepartureTime] = useState("07:00 AM");
  const [arrivalTime, setArrivalTime] = useState("12:30 PM");
  const [ticketPrice, setTicketPrice] = useState("450");
  const [seatNumbers, setSeatNumbers] = useState("1 - 100");
  const [totalCoaches, setTotalCoaches] = useState("2");
  const [totalSeats, setTotalSeats] = useState("100");
  const [isActive, setIsActive] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingDummy, setIsCreatingDummy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/trains`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          trainNumber: trainNumber.trim(),
          trainName: trainName.trim(),
          trainType,
          origin: origin.trim(),
          destination: destination.trim(),
          departureTime: departureTime.trim(),
          arrivalTime: arrivalTime.trim(),
          ticketPrice: Number(ticketPrice),
          seatNumbers: seatNumbers.trim(),
          totalCoaches: Number(totalCoaches),
          totalSeats: Number(totalSeats),
          isActive,
        }),
      });

      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to create train");
      }

      router.push("/dashboard/operator/trains");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create train");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateDummy = async () => {
    setError(null);
    setIsCreatingDummy(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/trains/dummy`, {
        method: "POST",
        credentials: "include",
      });

      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to create dummy train");
      }

      router.push("/dashboard/operator/trains");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create dummy train"
      );
    } finally {
      setIsCreatingDummy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/operator/trains"
          className={cn(
            buttonVariants({ variant: "outline", size: "default" }),
            "h-9 gap-2 rounded-lg"
          )}
        >
          <ArrowLeft className="size-4" />
          <span>Back to Trains</span>
        </Link>

        <Button
          type="button"
          variant="outline"
          disabled={isCreatingDummy || isSubmitting}
          onClick={() => void handleCreateDummy()}
          className="h-9 gap-2 rounded-lg border-emerald-200 bg-emerald-50/70 text-xs font-semibold text-[#059669] hover:bg-emerald-100/80"
        >
          <Sparkles className="size-3.5" />
          <span>
            {isCreatingDummy ? "Creating Dummy..." : "Create Dummy Train"}
          </span>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <Badge variant="secondary" className="mb-2 w-fit bg-emerald-50 text-[#059669]">
            New Train
          </Badge>
          <CardTitle className="flex items-center gap-2 text-xl text-[#0F2140]">
            <TrainFront className="size-5" />
            <span>Create New Train</span>
          </CardTitle>
          <CardDescription>
            Register a new train profile or use &ldquo;Create Dummy Train&rdquo; to
            generate one automatically.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="train-number">Train Number</Label>
                <Input
                  id="train-number"
                  required
                  value={trainNumber}
                  onChange={(e) => setTrainNumber(e.target.value)}
                  placeholder="701"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="train-type">Train Type</Label>
                <select
                  id="train-type"
                  value={trainType}
                  onChange={(e) =>
                    setTrainType(e.target.value as (typeof TRAIN_TYPES)[number])
                  }
                  className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-[#0F2140] focus:outline-none focus:ring-2 focus:ring-ring/50"
                >
                  {TRAIN_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="train-name">Train Name</Label>
              <Input
                id="train-name"
                required
                value={trainName}
                onChange={(e) => setTrainName(e.target.value)}
                placeholder="Suborno Express"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="origin">Origin</Label>
                <Input
                  id="origin"
                  required
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Dhaka (Kamalapur)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="destination">Destination</Label>
                <Input
                  id="destination"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Chattogram"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="departure-time">Departure Time</Label>
                <Input
                  id="departure-time"
                  required
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  placeholder="07:00 AM"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="arrival-time">Arrival Time</Label>
                <Input
                  id="arrival-time"
                  required
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  placeholder="12:30 PM"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ticket-price">Ticket Price (BDT)</Label>
                <Input
                  id="ticket-price"
                  type="number"
                  min={0}
                  required
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                  placeholder="450"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="seat-numbers">Seat Numbers</Label>
                <Input
                  id="seat-numbers"
                  required
                  value={seatNumbers}
                  onChange={(e) => setSeatNumbers(e.target.value)}
                  placeholder="1 - 100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="total-coaches">Total Coaches</Label>
                <Input
                  id="total-coaches"
                  type="number"
                  min={1}
                  required
                  value={totalCoaches}
                  onChange={(e) => setTotalCoaches(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="total-seats">Total Seats</Label>
                <Input
                  id="total-seats"
                  type="number"
                  min={1}
                  required
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(e.target.value)}
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 rounded border-slate-300 accent-[#0F2140]"
              />
              Active for scheduling
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Link
                href="/dashboard/operator/trains"
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" }),
                  "h-10 rounded-xl px-4"
                )}
              >
                Cancel
              </Link>
              <Button
                type="submit"
                disabled={isSubmitting || isCreatingDummy}
                className="h-10 rounded-xl bg-[#059669] px-5 text-sm font-semibold text-white hover:bg-[#047857]"
              >
                {isSubmitting ? "Saving..." : "Create Train"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
