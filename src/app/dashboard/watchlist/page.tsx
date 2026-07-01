import { requireRolePage } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { WatchlistForm } from "@/components/WatchlistForm";
import { ToggleActiveButton } from "@/components/ToggleActiveButton";

export default async function WatchlistPage() {
  await requireRolePage(["SUPERVISOR", "ADMIN"]);

  const entries = await prisma.watchlistEntry.findMany({
    orderBy: { createdAt: "desc" },
    include: { createdByStaff: { select: { name: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Watchlist</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          A match at check-in shows a silent alert to gate staff — never an automatic hard block.
        </p>
      </div>

      <div className="rounded-lg border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
        <WatchlistForm />
      </div>

      <div className="overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Identifier</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Added by</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]">
                <td className="px-4 py-3 font-medium text-zinc-950 dark:text-zinc-50">{entry.name}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{entry.identifier ?? "—"}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{entry.reason}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                  {entry.createdByStaff.name}
                </td>
                <td className="px-4 py-3">
                  {entry.isActive ? (
                    <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-800 dark:bg-red-900 dark:text-red-200">
                      Active
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <ToggleActiveButton
                    endpoint={`/api/watchlist/${entry.id}`}
                    isActive={entry.isActive}
                  />
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                  No watchlist entries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
