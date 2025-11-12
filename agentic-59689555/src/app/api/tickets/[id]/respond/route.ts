'use server';

import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { getBase44Client } from "@/lib/base44";
import { generateAIResponse, buildTimeline } from "@/lib/ai";

const bodySchema = z.object({
  mode: z.enum(["auto", "manual"]).default("auto"),
  manualResponse: z.string().min(10).optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const parseResult = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parseResult.success) {
    return NextResponse.json(
      { error: parseResult.error.format() },
      { status: 400 },
    );
  }

  const { mode, manualResponse } = parseResult.data;
  const client = getBase44Client();
  const { id } = await context.params;

  try {
    const ticket = await client.getTicket(id);
    if (!ticket) {
      return NextResponse.json(
        { error: `Ticket ${id} introuvable` },
        { status: 404 },
      );
    }

    const resolution =
      mode === "manual" && manualResponse
        ? {
            ticketId: ticket.id,
            message: manualResponse,
            actions: ["Réponse manuelle envoyée"],
            confidence: 1,
            category: ticket.category,
            eta: "immédiat",
            summary: `Réponse manuelle fournie pour "${ticket.subject}".`,
            executionId: randomUUID(),
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
          }
        : generateAIResponse(ticket);

    const timeline = buildTimeline(resolution);

    const updatedTicket = await client.updateTicket(ticket.id, {
      status: "resolved",
      admin_response: resolution.message,
      automation_notes: resolution.summary,
      ai_confidence: resolution.confidence,
      resolved_at: resolution.completedAt,
    });

    await client.recordEvent({
      ticket_id: ticket.id,
      actor: mode === "manual" ? "operator" : "ai-guardian",
      actor_type: mode === "manual" ? "admin" : "ai",
      summary: resolution.summary,
      metadata: {
        actions: resolution.actions,
        mode,
        timeline,
      },
    });

    return NextResponse.json({
      data: {
        ticket: updatedTicket,
        resolution,
        timeline,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue côté serveur.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
