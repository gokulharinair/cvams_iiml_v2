import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRoleApi } from "@/lib/dal";
import { createWatchlistSchema } from "@/lib/validation";

const WATCHLIST_ROLES = ["SUPERVISOR", "ADMIN"] as const;

export async function GET(request: NextRequest) {
  const auth = await requireRoleApi(request, [...WATCHLIST_ROLES]);
  if (!auth.ok) return auth.response;

  const entries = await prisma.watchlistEntry.findMany({
    orderBy: { createdAt: "desc" },
    include: { createdByStaff: { select: { name: true } } },
  });

  return NextResponse.json({ entries });
}

export async function POST(request: NextRequest) {
  const auth = await requireRoleApi(request, [...WATCHLIST_ROLES]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = createWatchlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const entry = await prisma.watchlistEntry.create({
    data: {
      name: parsed.data.name,
      identifier: parsed.data.identifier || null,
      reason: parsed.data.reason,
      createdByStaffId: auth.user.id,
    },
  });

  return NextResponse.json({ entry }, { status: 201 });
}
