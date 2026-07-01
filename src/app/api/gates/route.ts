import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRoleApi } from "@/lib/dal";
import { createGateSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const auth = await requireRoleApi(request, ["GUARD", "SUPERVISOR", "ADMIN"]);
  if (!auth.ok) return auth.response;

  const gates = await prisma.gate.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ gates });
}

export async function POST(request: NextRequest) {
  const auth = await requireRoleApi(request, ["ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = createGateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const gate = await prisma.gate.create({
    data: { name: parsed.data.name, location: parsed.data.location || null },
  });

  return NextResponse.json({ gate }, { status: 201 });
}
