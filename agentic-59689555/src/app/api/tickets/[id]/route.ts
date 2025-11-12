'use server';

import { NextRequest, NextResponse } from "next/server";
import { getBase44Client } from "@/lib/base44";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const client = getBase44Client();
  try {
    const ticket = await client.getTicket(id);
    if (!ticket) {
      return NextResponse.json(
        { error: `Ticket ${id} introuvable` },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: ticket });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue côté serveur.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
