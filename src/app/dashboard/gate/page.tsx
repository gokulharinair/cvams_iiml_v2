import { requireRolePage } from "@/lib/dal";
import { GateConsole } from "@/components/GateConsole";

export default async function GateConsolePage() {
  await requireRolePage(["GUARD", "SUPERVISOR", "ADMIN"]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Gate Console</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Scan a guest pass or use manual override to check guests in and out.
        </p>
      </div>
      <GateConsole />
    </div>
  );
}
