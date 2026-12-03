import { NextResponse } from "next/server";
import { authDb } from "@/lib/auth";

export async function GET() {
  try {
    const trains = await authDb
      .collection("trains")
      .find({ isActive: true })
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
