import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRolePage } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { RevokePassButton } from "@/components/RevokePassButton";

type Props = { params: Promise<{ id: string }> };

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function PassDetailPage({ params }: Props) {
  const user = await requireRolePage(["GUARD", "SUPERVISOR", "ADMIN"]);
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

  if (!pass) notFound();

  const canRevoke = (user.role === "SUPERVISOR" || user.role === "ADMIN") && pass.status === "ACTIVE";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {pass.guest.fullName}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Issued by {pass.issuedByStaff.name} · Status: {pass.status}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/pass/${pass.token}`}
            className="rounded-full border border-black/[.08] px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
          >
            View pass / QR
          </Link>
          {canRevoke && <RevokePassButton passId={pass.id} />}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg border border-black/[.08] bg-white p-5 text-sm dark:border-white/[.145] dark:bg-zinc-950">
        <div>
          <p className="text-zinc-500 dark:text-zinc-400">Host</p>
          <p className="font-medium text-zinc-950 dark:text-zinc-50">{pass.hostName}</p>
        </div>
        <div>
          <p className="text-zinc-500 dark:text-zinc-400">Purpose</p>
          <p className="font-medium text-zinc-950 dark:text-zinc-50">{pass.purpose}</p>
        </div>
        <div>
          <p className="text-zinc-500 dark:text-zinc-400">Valid from</p>
          <p className="font-medium text-zinc-950 dark:text-zinc-50">
            {formatDateTime(pass.validFrom)}
          </p>
        </div>
        <div>
          <p className="text-zinc-500 dark:text-zinc-400">Valid to</p>
          <p className="font-medium text-zinc-950 dark:text-zinc-50">
            {formatDateTime(pass.validTo)}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Check-in/out history</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Direction</th>
                <th className="px-4 py-3">Gate</th>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Flags</th>
              </tr>
            </thead>
            <tbody>
              {pass.checkEvents.map((event) => (
                <tr
                  key={event.id}
                  className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]"
                >
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {formatDateTime(event.timestamp)}
                  </td>
                  <td className="px-4 py-3 font-medium text-zinc-950 dark:text-zinc-50">
                    {event.direction}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{event.gate.name}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {event.staffUser.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {event.isOverride && <span className="mr-2">Override: {event.overrideReasonCode}</span>}
                    {event.isDuplicateFlag && <span className="mr-2 text-amber-600 dark:text-amber-400">Duplicate</span>}
                    {event.isWatchlistAlert && (
                      <span className="text-red-600 dark:text-red-400">Watchlist alert</span>
                    )}
                  </td>
                </tr>
              ))}
              {pass.checkEvents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                    No check-in/out events yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
