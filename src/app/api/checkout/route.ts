import { NextResponse, type NextRequest } from "next/server";
import { requireRoleApi } from "@/lib/dal";
import { checkEventSchema } from "@/lib/validation";
import { processCheckEvent } from "@/lib/checkevents";

export async function POST(request: NextRequest) {
  const auth = await requireRoleApi(request, ["GUARD", "SUPERVISOR", "ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = checkEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await processCheckEvent({
    ...parsed.data,
    direction: "OUT",
    staffUserId: auth.user.id,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result, { status: 201 });
}
