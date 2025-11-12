import { Suspense } from "react";
import {
  ActivitySquare,
  Users,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { getBase44Client } from "@/lib/base44";
import { AutomationPanel } from "@/components/automation-panel";
import { StatCard } from "@/components/stat-card";
import { DashboardClient } from "@/components/dashboard-client";
import { Ticket, MetricSnapshot } from "@/lib/types";

async function loadInitialData() {
  const client = getBase44Client();
  const [tickets, metrics] = await Promise.all([
    client.listTickets({ status: "open" }).catch(() => [] as Ticket[]),
    client.metrics().catch(
      () =>
        ({
          totalUsers: 0,
          activeRevenue: 0,
          activeServers: 0,
          openTickets: 0,
          pendingServices: 0,
          uptimeScore: 99.9,
          averageResolutionMinutes: 45,
          automationSuccessRate: 90,
        }) satisfies MetricSnapshot,
    ),
  ]);
  return { tickets, metrics };
}

export default async function Home() {
  const initial = await loadInitialData();
  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-6 py-12 md:px-10 lg:px-12">
      <header className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-violet-100">
          <ShieldCheck className="h-4 w-4" />
          SafeGuardian IA — Panel Opérateur
        </div>
        <div className="space-y-3">
          <h1 className="text-4xl font-semibold text-white md:text-5xl">
            Supervision en temps réel &amp; réponses IA automatisées
          </h1>
          <p className="max-w-3xl text-base text-slate-300">
            SafeGuardian orchestre un agent autonome connecté à Base44 :
            surveillance continue, remédiation instantanée, emails clients,
            rapports conformité et escalades intelligentes en un seul centre.
          </p>
        </div>
        <Suspense fallback={<div className="h-32" />}>
          <MetricGrid metrics={initial.metrics} />
        </Suspense>
      </header>

      <AutomationPanel />

      <Suspense fallback={<div className="h-[540px]" />}>
        <DashboardClient initialTickets={initial.tickets} />
      </Suspense>
    </main>
  );
}

type MetricGridProps = {
  metrics: MetricSnapshot;
};

function MetricGrid({ metrics }: MetricGridProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon={Users}
        label="Utilisateurs supervisés"
        value={metrics.totalUsers.toLocaleString("fr-FR")}
        description="Comptes actifs gérés par SafeGuardian"
        accent="cyan"
      />
      <StatCard
        icon={ActivitySquare}
        label="Tickets critiques ouverts"
        value={metrics.openTickets.toString()}
        description="Priorisation automatique par l'assistant IA"
        accent="amber"
      />
      <StatCard
        icon={Server}
        label="Services protégés"
        value={`${metrics.activeServers} / 60`}
        description="Serveurs surveillés en temps réel"
        accent="violet"
      />
      <StatCard
        icon={Zap}
        label="Réactivité moyenne"
        value={`${metrics.averageResolutionMinutes} min`}
        description="Temps de résolution assistée par l'IA"
        accent="emerald"
      />
    </div>
  );
}
