import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import type { Role } from "@prisma/client";
import { getSessionPayload, type SessionPayload } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const verifySession = cache(async (): Promise<SessionPayload | null> => {
  return getSessionPayload();
});

/** Re-checks StaffUser.isActive against the DB — catches deactivation mid-shift. */
export const getCurrentUser = cache(async () => {
  const session = await verifySession();
  if (!session) return null;

  const user = await prisma.staffUser.findUnique({
    where: { id: session.staffUserId },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  if (!user || !user.isActive) return null;

  return user;
});

/** For Server Components/layouts/pages — redirects on missing session or wrong role. */
export async function requireRolePage(allowed: Role[]) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!allowed.includes(user.role)) {
    redirect("/dashboard");
  }
  return user;
}

type RequireRoleApiResult =
  | { ok: true; user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>> }
  | { ok: false; response: NextResponse };

/** For Route Handlers — returns either the verified user or a ready-to-return NextResponse. */
export async function requireRoleApi(
  _request: NextRequest,
  allowed: Role[]
): Promise<RequireRoleApiResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Not authenticated" }, { status: 401 }),
    };
  }
  if (!allowed.includes(user.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Not authorized" }, { status: 403 }),
    };
  }
  return { ok: true, user };
}
