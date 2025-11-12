"use client";

import { useState, useTransition } from "react";
import clsx from "clsx";
import {
  Bot,
  Sparkles,
  Loader2,
  ShieldCheck,
  ClipboardList,
  Mail,
} from "lucide-react";
import { Ticket } from "@/lib/types";

type TicketDetailProps = {
  ticket: Ticket | null;
  onResolved?: (ticket: Ticket) => void;
};

type ResolutionPayload = {
  ticket: Ticket;
  resolution: {
    message: string;
    confidence: number;
    actions: string[];
    summary: string;
    eta: string;
  };
  timeline: {
    duration: number;
    start: string;
    end: string;
  };
};

export function TicketDetail({ ticket, onResolved }: TicketDetailProps) {
  const [resolution, setResolution] = useState<ResolutionPayload | null>(null);
  const [isPending, startTransition] = useTransition();
  const [manualMode, setManualMode] = useState(false);
  const [manualMessage, setManualMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!ticket) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-white/5 bg-slate-900/40 p-10 text-center backdrop-blur-xl">
        <Bot className="h-12 w-12 text-violet-300" />
        <h3 className="mt-4 text-xl font-semibold text-white">
          Sélectionnez un ticket
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-400">
          L’assistant SafeGuardian analyse en permanence les demandes. Choisissez
          un ticket pour consulter l’analyse détaillée et déclencher une réponse.
        </p>
      </div>
    );
  }

  const handleResolve = () => {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch(`/api/tickets/${ticket.id}/respond`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            manualMode && manualMessage
              ? { mode: "manual", manualResponse: manualMessage }
              : { mode: "auto" },
          ),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => null);
          throw new Error(data?.error ?? "Échec de l’automatisation");
        }

        const data: { data: ResolutionPayload } = await response.json();
        setResolution(data.data);
        onResolved?.(data.data.ticket);
        setManualMessage("");
        setManualMode(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      }
    });
  };

  return (
    <div className="flex h-full flex-col gap-4 rounded-3xl border border-white/5 bg-slate-900/60 p-6 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-violet-400/40 bg-violet-500/10 px-3 py-1 text-xs uppercase tracking-wide text-violet-100">
              {ticket.category}
            </span>
            <span
              className={clsx(
                "rounded-full border px-3 py-1 text-xs uppercase tracking-wide",
                ticket.status === "resolved"
                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                  : "border-amber-400/40 bg-amber-500/10 text-amber-100",
              )}
            >
              {ticket.status === "resolved" ? "Résolu" : "Ouvert"}
            </span>
          </div>
          <h2 className="mt-4 text-2xl font-semibold text-white">
            {ticket.subject}
          </h2>
          <p className="mt-2 text-sm text-slate-300">{ticket.message}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span>{ticket.client_email}</span>
            {ticket.client_name && (
              <>
                <span>•</span>
                <span>{ticket.client_name}</span>
              </>
            )}
            <span>•</span>
            <span>Ticket #{ticket.id}</span>
          </div>
        </div>
        <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 text-right text-sm text-violet-100">
          <p className="font-semibold">Temps de traitement estimé</p>
          <p className="text-xl font-bold">
            {resolution?.resolution.eta ?? "15 minutes"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/5 bg-black/30 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <ClipboardList className="h-4 w-4 text-violet-300" />
            Historique
          </div>
          <div className="mt-3 space-y-3 text-sm text-slate-300">
            {ticket.history && ticket.history.length > 0 ? (
              ticket.history
                .slice()
                .reverse()
                .map((event) => (
                  <div
                    key={event.id}
                    className="rounded-xl border border-white/5 bg-white/5 px-3 py-2"
                  >
                    <p className="text-xs text-slate-400">
                      {event.actor_type.toUpperCase()} ·{" "}
                      {new Date(event.created_at).toLocaleString("fr-FR")}
                    </p>
                    <p className="mt-1">{event.summary}</p>
                  </div>
                ))
            ) : (
              <p className="text-xs text-slate-500">
                Aucun événement enregistré sur ce ticket.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/5 bg-black/30 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Pilotage IA
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-400">
              <input
                type="checkbox"
                className="accent-violet-500"
                checked={manualMode}
                onChange={(event) => setManualMode(event.target.checked)}
              />
              Mode manuel
            </label>
          </div>

          {manualMode ? (
            <textarea
              className="mt-3 w-full rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400/40 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              rows={6}
              placeholder="Rédiger une réponse personnalisée..."
              value={manualMessage}
              onChange={(event) => setManualMessage(event.target.value)}
            />
          ) : (
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>
                SafeGuardian propose une réponse complète fondée sur les
                incidents similaires et la base de connaissances sectorielle.
              </p>
              {resolution ? (
                <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 text-xs text-violet-100">
                  {resolution.resolution.message.split("\n").map((line, idx) =>
                    line ? <p key={idx}>{line}</p> : <br key={idx} />,
                  )}
                </div>
              ) : null}
            </div>
          )}

          {resolution ? (
            <div className="mt-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-100">
              <p className="font-semibold">
                Confiance IA : {Math.round(resolution.resolution.confidence * 100)}%
              </p>
              <ul className="mt-2 space-y-1">
                {resolution.resolution.actions.map((action) => (
                  <li key={action} className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {error ? (
            <div className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-100">
              {error}
            </div>
          ) : null}

          <button
            onClick={handleResolve}
            disabled={isPending || (manualMode && manualMessage.length < 10)}
            className={clsx(
              "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Traitement en cours...
              </>
            ) : manualMode ? (
              <>
                <Mail className="h-4 w-4" />
                Envoyer la réponse manuelle
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Lancer la résolution automatique
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
