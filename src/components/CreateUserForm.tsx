"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function CreateUserForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        role: String(form.get("role") ?? "GUARD"),
      }),
    });
    if (response.ok) {
      (event.target as HTMLFormElement).reset();
      router.refresh();
    } else {
      const data = await response.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Could not create user.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <input name="name" placeholder="Full name" required className="input" />
      <input name="email" type="email" placeholder="Email" required className="input" />
      <input name="password" type="password" placeholder="Temporary password" required className="input" />
      <select name="role" defaultValue="GUARD" className="input">
        <option value="GUARD">Guard</option>
        <option value="SUPERVISOR">Supervisor</option>
        <option value="ADMIN">Admin</option>
      </select>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-60"
      >
        {pending ? "Creating…" : "Create staff account"}
      </button>
      {error && <p className="w-full text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}
