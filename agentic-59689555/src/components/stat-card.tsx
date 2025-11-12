import { LucideIcon } from "lucide-react";
import clsx from "clsx";

const accentMap = {
  cyan: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/40 text-cyan-50",
  emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/40 text-emerald-50",
  violet: "from-violet-500/20 to-violet-500/5 border-violet-500/40 text-violet-50",
  amber: "from-amber-500/20 to-amber-500/5 border-amber-500/40 text-amber-100",
  sky: "from-sky-500/20 to-sky-500/5 border-sky-500/40 text-sky-50",
  rose: "from-rose-500/20 to-rose-500/5 border-rose-500/40 text-rose-50",
} as const;

type AccentKey = keyof typeof accentMap;

export type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  description?: string;
  accent?: AccentKey;
};

export function StatCard({
  icon: Icon,
  label,
  value,
  description,
  accent = "violet",
}: StatCardProps) {
  return (
    <div
      className={clsx(
        "rounded-2xl border bg-gradient-to-br px-6 py-5 shadow-lg shadow-black/20 transition-transform hover:-translate-y-0.5",
        accentMap[accent],
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-white/70">
            {label}
          </p>
          <p className="mt-1 text-3xl font-semibold text-white">{value}</p>
        </div>
        <div className="rounded-xl bg-black/30 p-3">
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
      {description ? (
        <p className="mt-4 text-xs text-white/70">{description}</p>
      ) : null}
    </div>
  );
}
