export function CanonBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CANON: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    "CANON C-023": "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    PRESERVED: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    APPROVED: "border-amber-400/40 bg-amber-400/15 text-amber-300",
    PROPOSED: "border-sky-400/40 bg-sky-400/15 text-sky-300",
    UNRESOLVED: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  };

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
        styles[status] || "border-zinc-500/40 bg-zinc-500/15 text-zinc-300"
      }`}
    >
      [{status}]
    </span>
  );
}
