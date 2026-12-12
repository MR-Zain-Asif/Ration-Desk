import { NextResponse } from "next/server";
import { distributeInDb, loadDeskFromDb } from "@/lib/db";
import { getSignedInUser } from "@/lib/supabase-auth";

export async function POST(request: Request) {
  try {
    const user = await getSignedInUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }

    const body = (await request.json()) as { cnic?: unknown; date?: unknown };
    const result = await distributeInDb(String(body.cnic ?? ""), String(body.date ?? ""));
    if (!result.ok) {
      return NextResponse.json(result, { status: 400 });
    }
    const data = await loadDeskFromDb();
    return NextResponse.json({ ...result, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to distribute ration.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
