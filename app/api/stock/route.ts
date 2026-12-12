import { NextResponse } from "next/server";
import { addStockInDb, loadDeskFromDb } from "@/lib/db";
import { getSignedInUser } from "@/lib/supabase-auth";

export async function POST(request: Request) {
  try {
    const user = await getSignedInUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }

    const body = (await request.json()) as { item?: unknown; quantity?: unknown };
    const result = await addStockInDb(String(body.item ?? ""), Number(body.quantity));
    if (!result.ok) {
      return NextResponse.json(result, { status: 400 });
    }
    const data = await loadDeskFromDb();
    return NextResponse.json({ ...result, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add stock.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
