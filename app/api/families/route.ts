import { NextResponse } from "next/server";
import { loadDeskFromDb, registerFamilyInDb, sanitizeDeskDataForClient } from "@/lib/db";
import { getSignedInUser } from "@/lib/neon-auth";
import type { FamilyInput } from "@/lib/ration-desk";

export async function POST(request: Request) {
  try {
    const user = await getSignedInUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }

    const body = (await request.json()) as FamilyInput;
    const result = await registerFamilyInDb(body);
    if (!result.ok) {
      return NextResponse.json(result, { status: 400 });
    }
    const data = sanitizeDeskDataForClient(await loadDeskFromDb());
    return NextResponse.json({ ...result, data });
  } catch (error) {
    console.error("POST /api/families failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not register family. Please try again." },
      { status: 500 }
    );
  }
}
