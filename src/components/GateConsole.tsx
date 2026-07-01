"use client";

import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/Banner";

type Gate = { id: string; name: string };
type Direction = "IN" | "OUT";
type PassSearchResult = { id: string; token: string; guestName: string; hostName: string; status: string };

type CheckResult = {
  ok: boolean;
  direction?: Direction;
  guestName?: string;
  isDuplicateFlag?: boolean;
  isWatchlistAlert?: boolean;
  error?: string;
};

const REASON_CODES = [
  { value: "FORGOT_PASS", label: "Guest forgot their pass" },
  { value: "SCANNER_UNAVAILABLE", label: "Scanner unavailable" },
  { value: "WALK_IN_NO_PASS", label: "Walk-in, no pre-registered pass" },
  { value: "OTHER", label: "Other" },
];

export function GateConsole() {
  const [gates, setGates] = useState<Gate[]>([]);
  const [gateId, setGateId] = useState("");
  const [direction, setDirection] = useState<Direction>("IN");
  const [scanValue, setScanValue] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [showOverride, setShowOverride] = useState(false);
  const [reasonCode, setReasonCode] = useState(REASON_CODES[0].value);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PassSearchResult[]>([]);
  const [walkInName, setWalkInName] = useState("");
  const [walkInHost, setWalkInHost] = useState("");
  const [walkInPurpose, setWalkInPurpose] = useState("");

  useEffect(() => {
    fetch("/api/gates")
      .then((res) => res.json())
      .then((data) => {
        setGates(data.gates ?? []);
        if (data.gates?.[0]) setGateId(data.gates[0].id);
      });
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, [result]);

  async function submitCheckEvent(body: Record<string, unknown>) {
    setPending(true);
    setResult(null);
    const endpoint = direction === "IN" ? "/api/checkin" : "/api/checkout";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gateId, ...body }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      setResult({ ok: true, direction, ...data });
    } else {
      setResult({ ok: false, error: typeof data?.error === "string" ? data.error : "Request failed." });
    }
    setPending(false);
    setScanValue("");
  }

  function handleScanSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!scanValue.trim() || !gateId) return;
    submitCheckEvent({ token: scanValue.trim() });
  }

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    const response = await fetch(
      `/api/passes?status=ACTIVE&q=${encodeURIComponent(searchQuery.trim())}`
    );
    const data = await response.json();
    setSearchResults(data.passes ?? []);
  }

  function handleOverrideExisting(pass: PassSearchResult) {
    submitCheckEvent({ token: pass.token, isOverride: true, overrideReasonCode: reasonCode });
    setSearchResults([]);
    setSearchQuery("");
  }

  async function handleWalkInCreateAndCheckIn() {
    if (!walkInName.trim() || !walkInHost.trim() || !walkInPurpose.trim() || !gateId) return;
    setPending(true);
    const now = new Date();
    const later = new Date(Date.now() + 8 * 60 * 60 * 1000);
    const createResponse = await fetch("/api/passes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guest: { fullName: walkInName.trim() },
        hostName: walkInHost.trim(),
        purpose: walkInPurpose.trim(),
        validFrom: now.toISOString(),
        validTo: later.toISOString(),
      }),
    });
    if (!createResponse.ok) {
      const data = await createResponse.json().catch(() => null);
      setResult({ ok: false, error: typeof data?.error === "string" ? data.error : "Could not create pass." });
      setPending(false);
      return;
    }
    const { token } = await createResponse.json();
    await submitCheckEvent({ token, isOverride: true, overrideReasonCode: "WALK_IN_NO_PASS" });
    setWalkInName("");
    setWalkInHost("");
    setWalkInPurpose("");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
          Gate
          <select
            value={gateId}
            onChange={(e) => setGateId(e.target.value)}
            className="input min-w-[200px]"
          >
            {gates.map((gate) => (
              <option key={gate.id} value={gate.id}>
                {gate.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex rounded-full border border-black/[.08] p-1 dark:border-white/[.145]">
          {(["IN", "OUT"] as Direction[]).map((d) => (
            <button
              key={d}
              onClick={() => setDirection(d)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                direction === d
                  ? "bg-foreground text-background"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              Check {d}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleScanSubmit}
        className="rounded-lg border border-black/[.08] bg-white p-5 dark:border-white/[.145] dark:bg-zinc-950"
      >
        <label className="text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">
          Scan pass (or type token + Enter)
        </label>
        <input
          ref={inputRef}
          value={scanValue}
          onChange={(e) => setScanValue(e.target.value)}
          placeholder="Waiting for scan…"
          disabled={pending || !gateId}
          className="input mt-2 w-full text-lg"
          autoFocus
        />
      </form>

      {result && (
        <div className="flex flex-col gap-2">
          {result.ok ? (
            <Banner variant="success" title={`Checked ${result.direction} — ${result.guestName}`} />
          ) : (
            <Banner variant="alert" title={result.error ?? "Check failed"} />
          )}
          {result.isDuplicateFlag && (
            <Banner variant="warning" title="Duplicate direction flagged">
              This pass already had its last event in the same direction. Recorded and flagged for
              review.
            </Banner>
          )}
          {result.isWatchlistAlert && (
            <Banner variant="alert" title="Watchlist match">
              This guest matches an active watchlist entry. Use your judgment — this is not an
              automatic denial.
            </Banner>
          )}
        </div>
      )}

      <div>
        <button
          onClick={() => setShowOverride((v) => !v)}
          className="text-sm font-medium text-zinc-700 underline hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50"
        >
          {showOverride ? "Hide manual override" : "Manual override (no scanner / lost pass / walk-in)"}
        </button>
      </div>

      {showOverride && (
        <div className="flex flex-col gap-5 rounded-lg border border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950">
          <label className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-300">
            Reason code (required, always logged)
            <select
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value)}
              className="input"
            >
              {REASON_CODES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-xs font-semibold uppercase text-zinc-600 dark:text-zinc-300">
              Search existing pass
            </p>
            <div className="mt-2 flex gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Guest or host name"
                className="input flex-1"
              />
              <button
                onClick={handleSearch}
                className="rounded-full border border-black/[.08] px-4 py-2 text-sm font-medium dark:border-white/[.145]"
              >
                Search
              </button>
            </div>
            {searchResults.length > 0 && (
              <ul className="mt-2 flex flex-col gap-1">
                {searchResults.map((pass) => (
                  <li key={pass.id}>
                    <button
                      onClick={() => handleOverrideExisting(pass)}
                      className="w-full rounded-md border border-black/[.08] px-3 py-2 text-left text-sm hover:bg-white dark:border-white/[.145] dark:hover:bg-zinc-900"
                    >
                      {pass.guestName} — host: {pass.hostName} ({pass.status})
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-zinc-600 dark:text-zinc-300">
              Or register a walk-in and check in now
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <input
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="Guest full name"
                className="input"
              />
              <input
                value={walkInHost}
                onChange={(e) => setWalkInHost(e.target.value)}
                placeholder="Host name"
                className="input"
              />
              <input
                value={walkInPurpose}
                onChange={(e) => setWalkInPurpose(e.target.value)}
                placeholder="Purpose of visit"
                className="input"
              />
              <button
                onClick={handleWalkInCreateAndCheckIn}
                disabled={pending}
                className="self-start rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-60"
              >
                Register &amp; check {direction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
