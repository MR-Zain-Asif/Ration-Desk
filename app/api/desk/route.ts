import { NextResponse } from "next/server";
import { loadDeskFromDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await loadDeskFromDb();
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load desk data.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
