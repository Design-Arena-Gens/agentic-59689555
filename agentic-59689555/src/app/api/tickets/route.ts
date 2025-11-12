'use server';

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBase44Client } from "@/lib/base44";

const querySchema = z.object({
  status: z
    .enum(["open", "in_progress", "resolved", "closed"])
    .optional(),
  limit: z
    .string()
    .transform((value) => Number(value))
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: "limit must be a positive number",
    })
    .optional(),
  scope: z.enum(["metrics"]).optional(),
});

export async function GET(request: NextRequest) {
  const search = Object.fromEntries(request.nextUrl.searchParams);
  const parseResult = querySchema.safeParse(search);

  if (!parseResult.success) {
    return NextResponse.json(
      { error: parseResult.error.format() },
      { status: 400 },
    );
  }

  const client = getBase44Client();
  const { status, limit, scope } = parseResult.data;

  try {
    if (scope === "metrics") {
      const metrics = await client.metrics();
      return NextResponse.json({ data: metrics });
    }

    const tickets = await client.listTickets({
      status,
      limit,
    });

    return NextResponse.json({ data: tickets });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue côté serveur.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
