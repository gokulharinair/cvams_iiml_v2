import "server-only";
import { prisma } from "@/lib/prisma";
import type { Direction } from "@prisma/client";

type ProcessCheckEventInput = {
  direction: Direction;
  token?: string;
  passId?: string;
  gateId: string;
  staffUserId: string;
  isOverride: boolean;
  overrideReasonCode?: string;
};

type ProcessCheckEventResult =
  | {
      ok: true;
      checkEventId: string;
      direction: Direction;
      isDuplicateFlag: boolean;
      isWatchlistAlert: boolean;
      guestName: string;
      passStatus: string;
    }
  | { ok: false; status: number; error: string };

export async function processCheckEvent(
  input: ProcessCheckEventInput
): Promise<ProcessCheckEventResult> {
  if (!input.token && !input.passId) {
    return { ok: false, status: 400, error: "A pass token or passId is required." };
  }

  const pass = await prisma.pass.findUnique({
    where: input.token ? { token: input.token } : { id: input.passId },
    include: { guest: true },
  });

  if (!pass) {
    return { ok: false, status: 404, error: "Pass not found." };
  }

  if (pass.status === "REVOKED") {
    return { ok: false, status: 403, error: "This pass has been revoked and cannot be used." };
  }

  const now = new Date();
  const isTimeExpired = pass.status === "EXPIRED" || now > pass.validTo;

  if (isTimeExpired && !input.isOverride) {
    return {
      ok: false,
      status: 403,
      error: "This pass has expired. Use a manual override with a reason code to allow entry.",
    };
  }

  if (input.isOverride && !input.overrideReasonCode) {
    return { ok: false, status: 400, error: "A reason code is required for a manual override." };
  }

  const lastEvent = await prisma.checkEvent.findFirst({
    where: { passId: pass.id },
    orderBy: { timestamp: "desc" },
  });

  const isDuplicateFlag =
    input.direction === "IN"
      ? lastEvent?.direction === "IN"
      : !lastEvent || lastEvent.direction === "OUT";

  const watchlistMatch = await prisma.watchlistEntry.findFirst({
    where: {
      isActive: true,
      OR: [
        { name: { equals: pass.guest.fullName.trim(), mode: "insensitive" } },
        ...(pass.guest.identityNumber
          ? [{ identifier: pass.guest.identityNumber }]
          : []),
      ],
    },
  });

  const checkEvent = await prisma.checkEvent.create({
    data: {
      passId: pass.id,
      gateId: input.gateId,
      staffUserId: input.staffUserId,
      direction: input.direction,
      isOverride: input.isOverride,
      overrideReasonCode: input.isOverride ? input.overrideReasonCode : null,
      isDuplicateFlag,
      isWatchlistAlert: Boolean(watchlistMatch),
    },
  });

  // An expired pass used via override, or a revoked-status transition, keeps its own
  // status field authoritative; time-based expiry is derived at check time rather than
  // eagerly written back here to avoid a background job for the MVP.

  return {
    ok: true,
    checkEventId: checkEvent.id,
    direction: checkEvent.direction,
    isDuplicateFlag: checkEvent.isDuplicateFlag,
    isWatchlistAlert: checkEvent.isWatchlistAlert,
    guestName: pass.guest.fullName,
    passStatus: pass.status,
  };
}
