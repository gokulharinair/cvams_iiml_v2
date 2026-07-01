"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@prisma/client";

export function RoleSelect({ userId, role }: { userId: string; role: Role }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    setPending(true);
    await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: event.target.value }),
    });
    router.refresh();
    setPending(false);
  }

  return (
    <select defaultValue={role} onChange={handleChange} disabled={pending} className="input text-xs">
      <option value="GUARD">Guard</option>
      <option value="SUPERVISOR">Supervisor</option>
      <option value="ADMIN">Admin</option>
    </select>
  );
}
