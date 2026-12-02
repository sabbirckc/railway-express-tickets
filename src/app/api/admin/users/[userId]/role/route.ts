import { NextResponse } from "next/server";
import { ObjectId, type Filter, type Document } from "mongodb";
import { authDb } from "@/lib/auth";
import { UserRole } from "@/shared/enums";

const VALID_ROLES = new Set<string>(Object.values(UserRole));

export async function PATCH(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { role?: unknown };
    const nextRole = typeof body.role === "string" ? body.role.trim() : "";

    if (!VALID_ROLES.has(nextRole)) {
      return NextResponse.json(
        { error: "Role must be passenger, operator, or admin" },
        { status: 400 }
      );
    }

    const filter: Filter<Document> = ObjectId.isValid(userId)
      ? { _id: new ObjectId(userId) }
      : ({ _id: userId } as unknown as Filter<Document>);

    const result = await authDb.collection("user").findOneAndUpdate(
      filter,
      { $set: { role: nextRole, updatedAt: new Date() } },
      { returnDocument: "after" }
    );

    if (!result) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        id: result._id.toString(),
        name: result.name,
        email: result.email,
        role: result.role,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update role" },
      { status: 500 }
    );
  }
}
