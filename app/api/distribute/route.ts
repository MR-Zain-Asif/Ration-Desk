import { NextResponse } from "next/server";
import { distributeInDb, loadDeskFromDb, sanitizeDeskDataForClient } from "@/lib/db";
import { getSignedInUser } from "@/lib/neon-auth";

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
    const data = sanitizeDeskDataForClient(await loadDeskFromDb());
    return NextResponse.json({ ...result, data });
  } catch (error) {
    console.error("POST /api/distribute failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not distribute ration. Please try again." },
      { status: 500 }
    );
  }
}
