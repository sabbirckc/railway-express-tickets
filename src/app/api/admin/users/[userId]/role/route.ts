import { NextResponse } from "next/server";
import { ObjectId, type Filter, type Document } from "mongodb";
import { authDb } from "@/lib/auth";
import { getServerSession } from "@/lib/auth-session";
import { UserRole } from "@/shared/enums";

const VALID_ROLES = new Set<string>(Object.values(UserRole));

export async function PATCH(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (session.user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    const { userId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { role?: unknown };
    const nextRole = typeof body.role === "string" ? body.role.trim() : "";

    if (!VALID_ROLES.has(nextRole)) {
      return NextResponse.json(
        { error: "Role must be passenger, operator, or admin" },
        { status: 400 }
      );
    }

    if (session.user.id === userId && nextRole !== UserRole.ADMIN) {
      return NextResponse.json(
        { error: "You cannot demote your own admin role" },
        { status: 400 }
      );
    }

    const filter: Filter<Document> = ObjectId.isValid(userId)
      ? { _id: new ObjectId(userId) }
      : ({ _id: userId } as unknown as Filter<Document>);

    const target = await authDb.collection("user").findOne(filter);
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (target.role === UserRole.ADMIN && nextRole !== UserRole.ADMIN) {
      const adminCount = await authDb
        .collection("user")
        .countDocuments({ role: UserRole.ADMIN });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "Cannot demote the last remaining admin account" },
          { status: 400 }
        );
      }
    }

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
