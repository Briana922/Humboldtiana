import type { ReactNode } from "react";
export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <div className="rounded-[3px] border border-line bg-white p-4">
      <div className="flex items-center justify-between text-ink-muted"><p className="text-xs">{label}</p>{icon}</div>
      <p className="mt-2 font-serif text-3xl font-semibold text-forest-800">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
    </div>
  );
}
