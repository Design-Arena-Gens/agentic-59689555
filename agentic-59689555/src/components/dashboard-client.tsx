"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { Ticket } from "@/lib/types";
import { TicketTable } from "./ticket-table";
import { TicketDetail } from "./ticket-detail";

const fetcher = (url: string) =>
  fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Erreur lors de la récupération de ${url}`);
      }
      return response.json();
    })
    .then((json) => json.data);

type DashboardClientProps = {
  initialTickets: Ticket[];
};

export function DashboardClient({ initialTickets }: DashboardClientProps) {
  const { data: ticketsData, mutate } = useSWR(
    "/api/tickets?status=open",
    fetcher,
    {
      refreshInterval: 8000,
      fallbackData: initialTickets,
    },
  );

  const tickets = (ticketsData as Ticket[]) ?? initialTickets;
  const [selectedState, setSelectedState] = useState<Ticket | null>(
    initialTickets[0] ?? null,
  );
  const selected = useMemo(() => {
    if (!selectedState) {
      return tickets[0] ?? null;
    }
    const refreshed = tickets.find((ticket) => ticket.id === selectedState.id);
    return refreshed ?? selectedState;
  }, [selectedState, tickets]);

  const handleResolved = (ticket: Ticket) => {
    mutate();
    setSelectedState(ticket);
  };

  const resolvedTickets = useMemo(
    () =>
      (ticketsData as Ticket[])?.filter(
        (ticket) => ticket.status === "resolved",
      ) ?? [],
    [ticketsData],
  );

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <TicketTable
          tickets={tickets}
          activeId={selected?.id}
          onSelect={setSelectedState}
        />
        {resolvedTickets.length > 0 && (
          <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 px-6 py-4 text-sm text-emerald-200">
            IA SafeGuardian a résolu {resolvedTickets.length} ticket(s)
            récemment. Consultez l’historique dans la timeline.
          </div>
        )}
      </div>
      <TicketDetail ticket={selected} onResolved={handleResolved} />
    </section>
  );
}
