const VARIANT_STYLES = {
  warning:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
  alert:
    "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200",
  success:
    "border-green-300 bg-green-50 text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-200",
  info: "border-zinc-300 bg-zinc-50 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200",
} as const;

export function Banner({
  variant,
  title,
  children,
}: {
  variant: keyof typeof VARIANT_STYLES;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`rounded-md border px-4 py-3 text-sm ${VARIANT_STYLES[variant]}`}>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1">{children}</div>}
    </div>
  );
}
