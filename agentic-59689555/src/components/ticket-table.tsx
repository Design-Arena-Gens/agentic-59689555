"use client";

import { ReactNode, useMemo } from "react";
import clsx from "clsx";
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";
import { Ticket } from "@/lib/types";

type TicketTableProps = {
  tickets: Ticket[];
  activeId?: string;
  onSelect?: (ticket: Ticket) => void;
};

const priorityStyles: Record<
  Ticket["priority"],
  { label: string; className: string }
> = {
  critical: {
    label: "Critique",
    className: "bg-rose-500/10 text-rose-200 border border-rose-400/40",
  },
  high: {
    label: "Haute",
    className: "bg-amber-500/10 text-amber-200 border border-amber-400/40",
  },
  medium: {
    label: "Normale",
    className: "bg-sky-500/10 text-sky-200 border border-sky-400/40",
  },
  low: {
    label: "Basse",
    className: "bg-emerald-500/10 text-emerald-200 border border-emerald-400/40",
  },
};

const statusIconMap: Record<Ticket["status"], ReactNode> = {
  open: <AlertTriangle className="h-4 w-4 text-amber-400" />,
  in_progress: <Clock className="h-4 w-4 text-sky-400" />,
  resolved: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
  closed: <ShieldAlert className="h-4 w-4 text-slate-400" />,
};

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  return `il y a ${days} j`;
}

export function TicketTable({ tickets, activeId, onSelect }: TicketTableProps) {
  const sorted = useMemo(
    () =>
      tickets.slice().sort((a, b) => {
        const priorityScore = (priority: Ticket["priority"]) => {
          switch (priority) {
            case "critical":
              return 4;
            case "high":
              return 3;
            case "medium":
              return 2;
            case "low":
            default:
              return 1;
          }
        };
        const diff = priorityScore(b.priority) - priorityScore(a.priority);
        if (diff !== 0) return diff;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }),
    [tickets],
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-white/5 bg-slate-900/40 backdrop-blur-lg">
      <div className="border-b border-white/5 px-6 py-4">
        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>{tickets.length} tickets à suivre</span>
          <span className="text-slate-400">IA active · temps réel</span>
        </div>
      </div>
      <div className="divide-y divide-white/5">
        {sorted.map((ticket) => {
          const priority = priorityStyles[ticket.priority];
          const isActive = ticket.id === activeId;
          return (
            <button
              key={ticket.id}
              onClick={() => onSelect?.(ticket)}
              className={clsx(
                "flex w-full items-stretch gap-4 px-6 py-5 text-left transition",
                "hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60",
                isActive ? "bg-violet-500/10" : "",
              )}
            >
              <div className="flex items-center">
                <div className="mr-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                  {statusIconMap[ticket.status]}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-semibold text-white">
                    {ticket.subject}
                  </span>
                  <span
                    className={clsx(
                      "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
                      priority.className,
                    )}
                  >
                    {priority.label}
                  </span>
                  {ticket.ai_confidence ? (
                    <span className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-100">
                      IA {Math.round(ticket.ai_confidence * 100)}%
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-slate-300">
                  {ticket.message}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span>{ticket.client_email}</span>
                  <span>•</span>
                  <span>Créé {formatRelative(ticket.created_at)}</span>
                  {ticket.resolved_at && (
                    <>
                      <span>•</span>
                      <span>
                        Résolu {formatRelative(ticket.resolved_at ?? "")}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center">
                <ArrowUpRight className="h-5 w-5 text-slate-400" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
