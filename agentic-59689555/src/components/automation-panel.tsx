"use client";

import useSWR from "swr";
import { useEffect, useMemo, useState, useTransition } from "react";
import clsx from "clsx";
import {
  Activity,
  RefreshCw,
  Bot,
  Sparkles,
  Timer,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { featuresConfig } from "@/lib/config";
import { AutomationRun } from "@/lib/types";

const fetcher = (url: string) =>
  fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Impossible de récupérer l’état de l’automatisation");
      }
      return response.json();
    })
    .then((json) => json.data);

export function AutomationPanel() {
  const { data, mutate } = useSWR("/api/automation", fetcher, {
    refreshInterval: 10000,
  });
  const [autoMode, setAutoMode] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!autoMode) return;
    const interval = setInterval(() => {
      triggerAutomation();
    }, featuresConfig.autoRunInterval);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoMode]);

  const triggerAutomation = () => {
    startTransition(async () => {
      await fetch("/api/automation", { method: "POST" });
      mutate();
    });
  };

  const lastRun = data?.runs?.[0];
  const statusBadge = useMemo(() => {
    if (!lastRun) return null;
    const baseClass =
      "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide";
    if (lastRun.status === "completed") {
      return (
        <span className={clsx(baseClass, "border-emerald-400/40 bg-emerald-500/10 text-emerald-100")}>
          Succès IA
        </span>
      );
    }
    if (lastRun.status === "failed") {
      return (
        <span className={clsx(baseClass, "border-rose-400/40 bg-rose-500/10 text-rose-100")}>
          Échec
        </span>
      );
    }
    return (
      <span className={clsx(baseClass, "border-amber-400/40 bg-amber-500/10 text-amber-100")}>
        En cours
      </span>
    );
  }, [lastRun]);

  return (
    <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 backdrop-blur-xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
            <Bot className="h-4 w-4 text-violet-300" />
            Automatisation SafeGuardian
          </div>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            IA autonome & résolution continue
          </h3>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            Analyse des tickets, orchestrations multi-étapes et notifications en temps réel.
            L’assistant répond instantanément aux demandes critiques et garde un historique de toutes les actions.
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <input
              type="checkbox"
              className="accent-violet-500"
              checked={autoMode}
              onChange={(event) => setAutoMode(event.target.checked)}
            />
            Mode continu ({featuresConfig.autoRunInterval / 1000}s)
          </label>
          <button
            onClick={triggerAutomation}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-500/20 disabled:opacity-50"
          >
            {isPending ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                IA en cours...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Lancer maintenant
              </>
            )}
          </button>
          {statusBadge}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <MetricCard
          icon={Activity}
          label="Tickets résolus par l’IA"
          value={data?.ticketsResolved ?? 0}
          accent="emerald"
        />
        <MetricCard
          icon={Timer}
          label="Dernier run"
          value={
            data?.lastRunAt
              ? new Intl.DateTimeFormat("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                }).format(new Date(data.lastRunAt))
              : "Jamais"
          }
        />
        <MetricCard
          icon={Sparkles}
          label="Tickets traités (run)"
          value={lastRun?.ticketsTouched ?? 0}
          accent="violet"
        />
        <MetricCard
          icon={CheckCircle}
          label="Résolutions réussies"
          value={lastRun?.ticketsResolved ?? 0}
          accent="sky"
        />
      </div>

      <div className="mt-6 space-y-3">
        {((data?.runs as AutomationRun[] | undefined) ?? []).map((run) => (
          <div
            key={run.id}
            className="rounded-2xl border border-white/5 bg-white/5 px-5 py-4 text-sm text-slate-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {run.status === "completed" ? (
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                ) : run.status === "failed" ? (
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                ) : (
                  <RefreshCw className="h-4 w-4 text-amber-400" />
                )}
                <span className="font-semibold text-white">
                  Run du{" "}
                  {new Date(run.startedAt).toLocaleString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}
                </span>
              </div>
              <div className="text-xs text-slate-400">
                {run.ticketsResolved} résolu(s) / {run.ticketsTouched} détecté(s)
              </div>
            </div>
            {run.notes ? (
              <p className="mt-2 text-xs text-slate-400">{run.notes}</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

type MetricCardProps = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  accent?: "emerald" | "violet" | "sky";
};

function MetricCard({ icon: Icon, label, value, accent = "emerald" }: MetricCardProps) {
  const accentClasses: Record<NonNullable<MetricCardProps["accent"]>, string> = {
    emerald: "border-emerald-400/40 bg-emerald-500/10 text-emerald-100",
    violet: "border-violet-400/40 bg-violet-500/10 text-violet-100",
    sky: "border-sky-400/40 bg-sky-500/10 text-sky-100",
  };

  return (
    <div
      className={clsx(
        "rounded-2xl border px-4 py-4 text-sm",
        accentClasses[accent],
      )}
    >
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-black/30 p-2">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide">{label}</p>
          <p className="mt-1 text-lg font-semibold">{value}</p>
        </div>
      </div>
    </div>
  );
}
