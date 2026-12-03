import { NextResponse } from "next/server";
import { authDb } from "@/lib/auth";
import { getServerSession } from "@/lib/auth-session";
import { UserRole } from "@/shared/enums";

const VALID_ROLES = new Set<string>(Object.values(UserRole));

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() ?? "";
    const roleFilter = searchParams.get("role")?.trim() ?? "";

    const query: Record<string, unknown> = {};

    if (roleFilter && VALID_ROLES.has(roleFilter)) {
      query.role = roleFilter;
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ name: regex }, { email: regex }];
    }

    const docs = await authDb
      .collection("user")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    const users = docs.map((doc) => ({
      id: doc._id.toString(),
      name: typeof doc.name === "string" ? doc.name : "",
      email: typeof doc.email === "string" ? doc.email : "",
      phone: typeof doc.phone === "string" ? doc.phone : null,
      image: typeof doc.image === "string" ? doc.image : null,
      role: typeof doc.role === "string" ? doc.role : UserRole.PASSENGER,
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : typeof doc.createdAt === "string"
            ? doc.createdAt
            : null,
    }));

    return NextResponse.json({ data: users });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load users" },
      { status: 500 }
    );
  }
}
