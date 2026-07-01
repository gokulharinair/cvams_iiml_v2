import Link from "next/link";
import { requireRolePage } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { getOnCampus } from "@/lib/oncampus";
import { getOverrideStats } from "@/lib/overrides";

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-black/[.08] bg-white p-5 dark:border-white/[.145] dark:bg-zinc-950">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-zinc-50">{value}</p>
    </div>
  );
}

export default async function DashboardOverviewPage() {
  const user = await requireRolePage(["GUARD", "SUPERVISOR", "ADMIN"]);

  const [activePassCount, onCampus] = await Promise.all([
    prisma.pass.count({ where: { status: "ACTIVE" } }),
    getOnCampus(),
  ]);

  const isSupervisorOrAdmin = user.role === "SUPERVISOR" || user.role === "ADMIN";
  const overrideStats = isSupervisorOrAdmin ? await getOverrideStats() : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Overview</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Welcome back, {user.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Active passes" value={activePassCount} />
        <StatCard label="Currently on campus" value={onCampus.length} />
        {overrideStats && (
          <StatCard label="Recent overrides logged" value={overrideStats.recentOverrides.length} />
        )}
      </div>

      <div className="rounded-lg border border-black/[.08] bg-white p-5 dark:border-white/[.145] dark:bg-zinc-950">
        <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">Quick actions</h2>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <Link
            href="/dashboard/gate"
            className="rounded-full bg-foreground px-4 py-2 font-medium text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            Go to Gate Console
          </Link>
          <Link
            href="/dashboard/passes/new"
            className="rounded-full border border-black/[.08] px-4 py-2 font-medium text-zinc-700 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
          >
            Register a guest pass
          </Link>
          <Link
            href="/dashboard/muster"
            className="rounded-full border border-black/[.08] px-4 py-2 font-medium text-zinc-700 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
          >
            View muster list
          </Link>
        </div>
      </div>
    </div>
  );
}
