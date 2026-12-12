import { NextResponse } from "next/server";
import { loadDeskFromDb, sanitizeDeskDataForClient } from "@/lib/db";
import { getSignedInUser } from "@/lib/neon-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSignedInUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }

    const data = sanitizeDeskDataForClient(await loadDeskFromDb());
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    console.error("GET /api/desk failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not load desk data. Please try again." },
      { status: 500 }
    );
  }
}
