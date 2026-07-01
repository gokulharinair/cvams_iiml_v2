import Link from "next/link";
import { requireRolePage } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  EXPIRED: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  REVOKED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function PassesPage() {
  await requireRolePage(["GUARD", "SUPERVISOR", "ADMIN"]);

  const passes = await prisma.pass.findMany({
    include: { guest: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Guest Passes</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Pre-registered and walk-in guest passes.
          </p>
        </div>
        <Link
          href="/dashboard/passes/new"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:bg-[#383838] dark:hover:bg-[#ccc]"
        >
          New pass
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Host</th>
              <th className="px-4 py-3">Valid from</th>
              <th className="px-4 py-3">Valid to</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {passes.map((pass) => (
              <tr
                key={pass.id}
                className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/passes/${pass.id}`}
                    className="font-medium text-zinc-950 hover:underline dark:text-zinc-50"
                  >
                    {pass.guest.fullName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{pass.hostName}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                  {formatDateTime(pass.validFrom)}
                </td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                  {formatDateTime(pass.validTo)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${STATUS_STYLES[pass.status]}`}
                  >
                    {pass.status}
                  </span>
                </td>
              </tr>
            ))}
            {passes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400">
                  No passes yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
