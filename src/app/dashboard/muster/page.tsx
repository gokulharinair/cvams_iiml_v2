import { requireRolePage } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { getOnCampus } from "@/lib/oncampus";

type Props = { searchParams: Promise<{ gateId?: string }> };

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function MusterPage({ searchParams }: Props) {
  await requireRolePage(["GUARD", "SUPERVISOR", "ADMIN"]);
  const { gateId } = await searchParams;

  const [onCampus, gates] = await Promise.all([
    getOnCampus(gateId),
    prisma.gate.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          Emergency Muster — Currently On Campus
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {onCampus.length} {onCampus.length === 1 ? "guest" : "guests"} currently on campus
          {gateId ? " (filtered by gate)" : ""}.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <a
          href="/dashboard/muster"
          className={`rounded-full px-3 py-1.5 ${
            !gateId
              ? "bg-foreground text-background"
              : "border border-black/[.08] text-zinc-700 dark:border-white/[.145] dark:text-zinc-300"
          }`}
        >
          All gates
        </a>
        {gates.map((gate) => (
          <a
            key={gate.id}
            href={`/dashboard/muster?gateId=${gate.id}`}
            className={`rounded-full px-3 py-1.5 ${
              gateId === gate.id
                ? "bg-foreground text-background"
                : "border border-black/[.08] text-zinc-700 dark:border-white/[.145] dark:text-zinc-300"
            }`}
          >
            {gate.name}
          </a>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Host</th>
              <th className="px-4 py-3">Gate (last entry)</th>
              <th className="px-4 py-3">Checked in at</th>
            </tr>
          </thead>
          <tbody>
            {onCampus.map((entry) => (
              <tr key={entry.passId} className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]">
                <td className="px-4 py-3 font-medium text-zinc-950 dark:text-zinc-50">
                  {entry.guestName}
                </td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{entry.hostName}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{entry.gateName}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                  {formatDateTime(entry.checkedInAt)}
                </td>
              </tr>
            ))}
            {onCampus.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                  No one currently on campus.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
