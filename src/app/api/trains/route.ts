import { NextResponse } from "next/server";
import { authDb } from "@/lib/auth";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from")?.trim() ?? "";
    const to = searchParams.get("to")?.trim() ?? "";
    const passengersRaw = Number(searchParams.get("passengers"));

    const query: Record<string, unknown> = { isActive: true };

    if (from) {
      query.origin = new RegExp(`^${escapeRegex(from)}$`, "i");
    }
    if (to) {
      query.destination = new RegExp(`^${escapeRegex(to)}$`, "i");
    }
    if (Number.isInteger(passengersRaw) && passengersRaw > 0) {
      query.totalSeats = { $gte: passengersRaw };
    }

    const trains = await authDb
      .collection("trains")
      .find(query)
      .sort({ trainNumber: 1 })
      .toArray();

    const data = trains.map((train) => ({
      ...train,
      _id: train._id.toString(),
    }));

    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load trains" },
      { status: 500 }
    );
  }
}
