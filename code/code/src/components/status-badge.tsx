const styles: Record<string, string> = {
  CREATED: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  PREPARING:
    "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  READY:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  DELIVERED:
    "bg-emerald-200 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100",
  CANCELED:
    "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export function StatusBadge({ status }: { status: string }) {
  const cls =
    styles[status] ?? "bg-muted text-muted-foreground";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      {status}
    </span>
  );
}
