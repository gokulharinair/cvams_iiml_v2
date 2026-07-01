import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ token: string }> };

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  EXPIRED: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  REVOKED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function PassPage({ params }: Props) {
  const { token } = await params;

  const pass = await prisma.pass.findUnique({
    where: { token },
    include: { guest: true },
  });

  if (!pass) {
    notFound();
  }

  const isTimeExpired = new Date() > pass.validTo;
  const effectiveStatus = pass.status === "ACTIVE" && isTimeExpired ? "EXPIRED" : pass.status;
  const qrDataUrl = await QRCode.toDataURL(pass.token, { margin: 1, width: 240 });

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black">
      <div className="w-full max-w-md rounded-xl border border-black/[.08] bg-white p-8 text-center shadow-sm dark:border-white/[.145] dark:bg-zinc-950">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          IIM Lucknow — Visitor Pass
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          {pass.guest.fullName}
        </h1>

        <span
          className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[effectiveStatus]}`}
        >
          {effectiveStatus}
        </span>

        <div className="mx-auto mt-6 w-fit rounded-lg border border-black/[.08] p-3 dark:border-white/[.145]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="Pass QR code" width={240} height={240} />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 text-left text-sm">
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Host</dt>
            <dd className="font-medium text-zinc-950 dark:text-zinc-50">{pass.hostName}</dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Purpose</dt>
            <dd className="font-medium text-zinc-950 dark:text-zinc-50">{pass.purpose}</dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Valid from</dt>
            <dd className="font-medium text-zinc-950 dark:text-zinc-50">
              {formatDateTime(pass.validFrom)}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Valid to</dt>
            <dd className="font-medium text-zinc-950 dark:text-zinc-50">
              {formatDateTime(pass.validTo)}
            </dd>
          </div>
        </dl>

        <p className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">
          Present this pass at the gate. It is valid for a single visit within the dates above.
        </p>
      </div>
    </div>
  );
}
