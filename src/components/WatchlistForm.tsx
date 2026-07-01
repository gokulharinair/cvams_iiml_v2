"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function WatchlistForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        identifier: String(form.get("identifier") ?? ""),
        reason: String(form.get("reason") ?? ""),
      }),
    });
    if (response.ok) {
      (event.target as HTMLFormElement).reset();
      router.refresh();
    } else {
      const data = await response.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Could not add entry.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <input name="name" placeholder="Full name" required className="input" />
      <input name="identifier" placeholder="ID/phone (optional)" className="input" />
      <input name="reason" placeholder="Reason" required className="input flex-1 min-w-[200px]" />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add to watchlist"}
      </button>
      {error && <p className="w-full text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}
