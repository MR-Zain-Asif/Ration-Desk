import { NextResponse } from "next/server";
import { loadDeskFromDb } from "@/lib/db";
import { getSignedInUser } from "@/lib/supabase-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSignedInUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }

    const data = await loadDeskFromDb();
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load desk data.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
