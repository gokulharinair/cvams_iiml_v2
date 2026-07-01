import { NextResponse, type NextRequest } from "next/server";
import { requireRoleApi } from "@/lib/dal";
import { getOverrideStats } from "@/lib/overrides";

export async function GET(request: NextRequest) {
  const auth = await requireRoleApi(request, ["SUPERVISOR", "ADMIN"]);
  if (!auth.ok) return auth.response;

  const stats = await getOverrideStats();
  return NextResponse.json(stats);
}
