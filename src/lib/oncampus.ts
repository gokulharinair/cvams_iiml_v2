import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type OnCampusEntry = {
  passId: string;
  guestName: string;
  hostName: string;
  gateId: string;
  gateName: string;
  checkedInAt: Date;
};

/**
 * "On campus" = for each pass, its most recent CheckEvent is an IN.
 * Uses Postgres DISTINCT ON to get the latest event per pass in one query.
 */
export async function getOnCampus(gateId?: string): Promise<OnCampusEntry[]> {
  const rows = await prisma.$queryRaw<OnCampusEntry[]>`
    SELECT * FROM (
      SELECT DISTINCT ON (ce."passId")
        ce."passId"    AS "passId",
        ce."direction" AS "direction",
        ce."timestamp" AS "checkedInAt",
        g."fullName"   AS "guestName",
        p."hostName"   AS "hostName",
        gt."id"        AS "gateId",
        gt."name"      AS "gateName"
      FROM "CheckEvent" ce
      JOIN "Pass" p ON p.id = ce."passId"
      JOIN "Guest" g ON g.id = p."guestId"
      JOIN "Gate" gt ON gt.id = ce."gateId"
      ORDER BY ce."passId", ce."timestamp" DESC
    ) latest
    WHERE latest."direction" = 'IN'
    ${gateId ? Prisma.sql`AND latest."gateId" = ${gateId}` : Prisma.empty}
    ORDER BY latest."checkedInAt" DESC
  `;

  return rows.map((row) => ({
    passId: row.passId,
    guestName: row.guestName,
    hostName: row.hostName,
    gateId: row.gateId,
    gateName: row.gateName,
    checkedInAt: row.checkedInAt,
  }));
}
