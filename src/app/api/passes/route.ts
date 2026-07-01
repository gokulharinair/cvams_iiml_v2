import { randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRoleApi } from "@/lib/dal";
import { createPassSchema } from "@/lib/validation";
import type { PassStatus } from "@prisma/client";

const PASS_ROLES = ["GUARD", "SUPERVISOR", "ADMIN"] as const;

export async function GET(request: NextRequest) {
  const auth = await requireRoleApi(request, [...PASS_ROLES]);
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "20")));

  const where = {
    ...(status ? { status: status as PassStatus } : {}),
    ...(q
      ? {
          OR: [
            { guest: { fullName: { contains: q, mode: "insensitive" as const } } },
            { hostName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [passes, total] = await Promise.all([
    prisma.pass.findMany({
      where,
      include: { guest: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.pass.count({ where }),
  ]);

  return NextResponse.json({
    passes: passes.map((pass) => ({
      id: pass.id,
      token: pass.token,
      guestName: pass.guest.fullName,
      hostName: pass.hostName,
      validFrom: pass.validFrom,
      validTo: pass.validTo,
      status: pass.status,
    })),
    total,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireRoleApi(request, [...PASS_ROLES]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = createPassSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { guest, hostName, hostContact, purpose, validFrom, validTo } = parsed.data;

  const validFromDate = new Date(validFrom);
  const validToDate = new Date(validTo);
  if (Number.isNaN(validFromDate.getTime()) || Number.isNaN(validToDate.getTime())) {
    return NextResponse.json({ error: "Invalid validFrom/validTo date." }, { status: 400 });
  }
  if (validToDate <= validFromDate) {
    return NextResponse.json({ error: "validTo must be after validFrom." }, { status: 400 });
  }

  const token = randomBytes(24).toString("base64url");

  const pass = await prisma.$transaction(async (tx) => {
    const createdGuest = await tx.guest.create({
      data: {
        fullName: guest.fullName,
        phone: guest.phone || null,
        email: guest.email || null,
        identityNumber: guest.identityNumber || null,
      },
    });

    return tx.pass.create({
      data: {
        token,
        hostName,
        hostContact: hostContact || null,
        purpose,
        validFrom: validFromDate,
        validTo: validToDate,
        issuedByStaffId: auth.user.id,
        guestId: createdGuest.id,
      },
    });
  });

  return NextResponse.json({ id: pass.id, token: pass.token }, { status: 201 });
}
