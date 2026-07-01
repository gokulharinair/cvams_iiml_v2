import { requireRolePage } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { CreateUserForm } from "@/components/CreateUserForm";
import { RoleSelect } from "@/components/RoleSelect";
import { ToggleActiveButton } from "@/components/ToggleActiveButton";

export default async function UsersPage() {
  await requireRolePage(["ADMIN"]);

  const users = await prisma.staffUser.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">Staff Accounts</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Manage guard, supervisor, and admin accounts.
        </p>
      </div>

      <div className="rounded-lg border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950">
        <CreateUserForm />
      </div>

      <div className="overflow-x-auto rounded-lg border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/[.08] text-xs uppercase text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-black/[.05] last:border-0 dark:border-white/[.08]">
                <td className="px-4 py-3 font-medium text-zinc-950 dark:text-zinc-50">{user.name}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{user.email}</td>
                <td className="px-4 py-3">
                  <RoleSelect userId={user.id} role={user.role} />
                </td>
                <td className="px-4 py-3">
                  {user.isActive ? (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800 dark:bg-green-900 dark:text-green-200">
                      Active
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <ToggleActiveButton endpoint={`/api/users/${user.id}`} isActive={user.isActive} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
