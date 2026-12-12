import { NextResponse } from "next/server";
import { addStockInDb, loadDeskFromDb, sanitizeDeskDataForClient } from "@/lib/db";
import { getSignedInUser } from "@/lib/neon-auth";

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
    const data = sanitizeDeskDataForClient(await loadDeskFromDb());
    return NextResponse.json({ ...result, data });
  } catch (error) {
    console.error("POST /api/stock failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not update stock. Please try again." },
      { status: 500 }
    );
  }
}
