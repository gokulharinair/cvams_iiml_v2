import { NextResponse, type NextRequest } from "next/server";
import { requireRoleApi } from "@/lib/dal";
import { getOnCampus } from "@/lib/oncampus";

export async function GET(request: NextRequest) {
  const auth = await requireRoleApi(request, ["GUARD", "SUPERVISOR", "ADMIN"]);
  if (!auth.ok) return auth.response;

  const gateId = request.nextUrl.searchParams.get("gateId") ?? undefined;
  const onCampus = await getOnCampus(gateId);

  return NextResponse.json({ onCampus, count: onCampus.length });
}
