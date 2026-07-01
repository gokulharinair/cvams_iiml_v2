"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

function defaultValidFrom() {
  const now = new Date();
  now.setSeconds(0, 0);
  return now.toISOString().slice(0, 16);
}

function defaultValidTo() {
  const later = new Date(Date.now() + 8 * 60 * 60 * 1000);
  later.setSeconds(0, 0);
  return later.toISOString().slice(0, 16);
}

export default function NewPassPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const body = {
      guest: {
        fullName: String(form.get("fullName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        email: String(form.get("email") ?? ""),
        identityNumber: String(form.get("identityNumber") ?? ""),
      },
      hostName: String(form.get("hostName") ?? ""),
      hostContact: String(form.get("hostContact") ?? ""),
      purpose: String(form.get("purpose") ?? ""),
      validFrom: new Date(String(form.get("validFrom"))).toISOString(),
      validTo: new Date(String(form.get("validTo"))).toISOString(),
    };

    const response = await fetch("/api/passes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const data = await response.json();
      router.push(`/pass/${data.token}`);
      return;
    }

    const data = await response.json().catch(() => null);
    setError(typeof data?.error === "string" ? data.error : "Could not create pass.");
    setPending(false);
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
        Register a guest pass
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Creates a time-boxed digital pass with a scannable QR code.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <fieldset className="flex flex-col gap-3 rounded-lg border border-black/[.08] p-4 dark:border-white/[.145]">
          <legend className="px-1 text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">
            Guest
          </legend>
          <input name="fullName" placeholder="Full name" required className="input" />
          <div className="grid grid-cols-2 gap-3">
            <input name="phone" placeholder="Phone (optional)" className="input" />
            <input name="email" type="email" placeholder="Email (optional)" className="input" />
          </div>
          <input name="identityNumber" placeholder="ID number (optional)" className="input" />
        </fieldset>

        <fieldset className="flex flex-col gap-3 rounded-lg border border-black/[.08] p-4 dark:border-white/[.145]">
          <legend className="px-1 text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">
            Visit details
          </legend>
          <input name="hostName" placeholder="Host name (who they're visiting)" required className="input" />
          <input name="hostContact" placeholder="Host contact (optional)" className="input" />
          <input name="purpose" placeholder="Purpose of visit" required className="input" />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              Valid from
              <input
                name="validFrom"
                type="datetime-local"
                required
                defaultValue={defaultValidFrom()}
                className="input"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              Valid to
              <input
                name="validTo"
                type="datetime-local"
                required
                defaultValue={defaultValidTo()}
                className="input"
              />
            </label>
          </div>
        </fieldset>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="self-start rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:bg-[#383838] disabled:opacity-60 dark:hover:bg-[#ccc]"
        >
          {pending ? "Creating…" : "Create pass"}
        </button>
      </form>
    </div>
  );
}
