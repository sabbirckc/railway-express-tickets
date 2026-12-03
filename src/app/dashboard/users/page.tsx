import { Suspense } from "react";
import { redirect } from "next/navigation";
import { UsersRolesClient } from "@/components/UsersRolesClient";
import { getServerSession } from "@/lib/auth-session";
import { UserRole } from "@/shared/enums";

async function UsersRolesGuard() {
  const session = await getServerSession();
  if (!session) {
    redirect("/signin");
  }
  if (session.user.role !== UserRole.ADMIN) {
    redirect("/dashboard");
  }

  return <UsersRolesClient />;
}

export default function UsersRolesPage() {
  return (
    <Suspense fallback={null}>
      <UsersRolesGuard />
    </Suspense>
  );
}
