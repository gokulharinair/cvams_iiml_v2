import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRoleApi } from "@/lib/dal";
import { revokePassSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const auth = await requireRoleApi(request, ["GUARD", "SUPERVISOR", "ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;

  const pass = await prisma.pass.findUnique({
    where: { id },
    include: {
      guest: true,
      issuedByStaff: { select: { name: true } },
      checkEvents: {
        orderBy: { timestamp: "desc" },
        include: { gate: { select: { name: true } }, staffUser: { select: { name: true } } },
      },
    },
  });

  if (!pass) {
    return NextResponse.json({ error: "Pass not found." }, { status: 404 });
  }

  return NextResponse.json({ pass });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await requireRoleApi(request, ["SUPERVISOR", "ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = revokePassSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const pass = await prisma.pass.update({
    where: { id },
    data: { status: "REVOKED" },
  });

  return NextResponse.json({ id: pass.id, status: pass.status });
}
