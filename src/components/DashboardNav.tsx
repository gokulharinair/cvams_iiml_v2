"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Role } from "@prisma/client";

type NavLink = { href: string; label: string; roles: Role[] };

const LINKS: NavLink[] = [
  { href: "/dashboard", label: "Overview", roles: ["GUARD", "SUPERVISOR", "ADMIN"] },
  { href: "/dashboard/gate", label: "Gate Console", roles: ["GUARD", "SUPERVISOR", "ADMIN"] },
  { href: "/dashboard/passes", label: "Passes", roles: ["GUARD", "SUPERVISOR", "ADMIN"] },
  { href: "/dashboard/muster", label: "Muster", roles: ["GUARD", "SUPERVISOR", "ADMIN"] },
  { href: "/dashboard/overrides", label: "Overrides", roles: ["SUPERVISOR", "ADMIN"] },
  { href: "/dashboard/watchlist", label: "Watchlist", roles: ["SUPERVISOR", "ADMIN"] },
  { href: "/dashboard/users", label: "Users", roles: ["ADMIN"] },
];

export function DashboardNav({ name, role }: { name: string; role: Role }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-6">
          <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">CVAMS</span>
          <nav className="flex flex-wrap gap-4 text-sm">
            {LINKS.filter((link) => link.roles.includes(role)).map((link) => {
              const isActive =
                link.href === "/dashboard" ? pathname === link.href : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    isActive
                      ? "font-medium text-zinc-950 dark:text-zinc-50"
                      : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">
            {name} · {role}
          </span>
          <button
            onClick={handleLogout}
            className="rounded-full border border-black/[.08] px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-300 dark:hover:bg-white/[.06]"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
