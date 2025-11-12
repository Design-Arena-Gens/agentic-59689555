'use server';

import { NextResponse } from "next/server";
import { getAutomationState, runAutomation } from "@/lib/automation";

export async function GET() {
  const state = getAutomationState();
  return NextResponse.json({ data: state });
}

export async function POST() {
  const run = await runAutomation();
  const state = getAutomationState();
  return NextResponse.json({ data: { run, state } });
}
