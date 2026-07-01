import { requireRolePage } from "@/lib/dal";
import { getOverrideStats } from "@/lib/overrides";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function OverridesPage() {
  await requireRolePage(["SUPERVISOR", "ADMIN"]);
  const { guards, recentOverrides } = await getOverrideStats();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          Manual Override Review
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Every guard-initiated override is logged here for supervisor review.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Per-guard frequency</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Guard</th>
                <th className="px-4 py-3">Overrides</th>
                <th className="px-4 py-3">Total check events</th>
                <th className="px-4 py-3">Override rate</th>
              </tr>
            </thead>
            <tbody>
              {guards.map((g) => (
                <tr key={g.staffUserId} className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]">
                  <td className="px-4 py-3 font-medium text-zinc-950 dark:text-zinc-50">{g.name}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{g.overrideCount}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{g.totalCheckEvents}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {(g.overrideRate * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
              {guards.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                    No check-in/out activity yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Recent overrides</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Guard</th>
                <th className="px-4 py-3">Gate</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Reason</th>
              </tr>
            </thead>
            <tbody>
              {recentOverrides.map((o) => (
                <tr key={o.id} className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]">
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {formatDateTime(o.timestamp)}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{o.guardName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{o.gateName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{o.guestName}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{o.reasonCode}</td>
                </tr>
              ))}
              {recentOverrides.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                    No overrides logged yet.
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
