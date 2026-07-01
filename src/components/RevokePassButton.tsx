"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RevokePassButton({ passId, disabled }: { passId: string; disabled?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleRevoke() {
    if (!confirm("Revoke this pass? This cannot be undone.")) return;
    setPending(true);
    await fetch(`/api/passes/${passId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REVOKE" }),
    });
    router.refresh();
    setPending(false);
  }

  return (
    <button
      onClick={handleRevoke}
      disabled={disabled || pending}
      className="rounded-full border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
    >
      {pending ? "Revoking…" : "Revoke pass"}
    </button>
  );
}
