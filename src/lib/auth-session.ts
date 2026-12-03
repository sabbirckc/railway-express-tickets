import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { UserRole } from "@/shared/enums";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export function normalizeRole(role: unknown): UserRole {
  if (role === UserRole.ADMIN || role === UserRole.OPERATOR || role === UserRole.PASSENGER) {
    return role;
  }
  return UserRole.PASSENGER;
}

export async function getServerSession(): Promise<{ user: SessionUser } | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image ?? null,
      role: normalizeRole(session.user.role),
    },
  };
}
