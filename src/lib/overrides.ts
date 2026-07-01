import "server-only";
import { prisma } from "@/lib/prisma";

export type GuardOverrideStat = {
  staffUserId: string;
  name: string;
  overrideCount: number;
  totalCheckEvents: number;
  overrideRate: number;
};

export type RecentOverride = {
  id: string;
  guardName: string;
  gateName: string;
  guestName: string;
  reasonCode: string | null;
  timestamp: Date;
};

export async function getOverrideStats(): Promise<{
  guards: GuardOverrideStat[];
  recentOverrides: RecentOverride[];
}> {
  const [overrideCounts, totalCounts, staffUsers, recent] = await Promise.all([
    prisma.checkEvent.groupBy({
      by: ["staffUserId"],
      where: { isOverride: true },
      _count: { _all: true },
    }),
    prisma.checkEvent.groupBy({
      by: ["staffUserId"],
      _count: { _all: true },
    }),
    prisma.staffUser.findMany({
      where: { role: { in: ["GUARD", "SUPERVISOR", "ADMIN"] } },
      select: { id: true, name: true },
    }),
    prisma.checkEvent.findMany({
      where: { isOverride: true },
      orderBy: { timestamp: "desc" },
      take: 50,
      include: {
        staffUser: { select: { name: true } },
        gate: { select: { name: true } },
        pass: { include: { guest: { select: { fullName: true } } } },
      },
    }),
  ]);

  const overrideByStaff = new Map(overrideCounts.map((r) => [r.staffUserId, r._count._all]));
  const totalByStaff = new Map(totalCounts.map((r) => [r.staffUserId, r._count._all]));

  const guards: GuardOverrideStat[] = staffUsers
    .map((staff) => {
      const overrideCount = overrideByStaff.get(staff.id) ?? 0;
      const totalCheckEvents = totalByStaff.get(staff.id) ?? 0;
      return {
        staffUserId: staff.id,
        name: staff.name,
        overrideCount,
        totalCheckEvents,
        overrideRate: totalCheckEvents > 0 ? overrideCount / totalCheckEvents : 0,
      };
    })
    .filter((g) => g.totalCheckEvents > 0 || g.overrideCount > 0)
    .sort((a, b) => b.overrideCount - a.overrideCount);

  const recentOverrides: RecentOverride[] = recent.map((event) => ({
    id: event.id,
    guardName: event.staffUser.name,
    gateName: event.gate.name,
    guestName: event.pass.guest.fullName,
    reasonCode: event.overrideReasonCode,
    timestamp: event.timestamp,
  }));

  return { guards, recentOverrides };
}
