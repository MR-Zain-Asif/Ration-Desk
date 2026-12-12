import { NextResponse } from "next/server";
import { authorizeApprovalRequest } from "@/lib/auth-rules";
import { approveFamilyInDb, loadDeskFromDb, sanitizeDeskDataForClient } from "@/lib/db";
import { getSignedInUser } from "@/lib/neon-auth";

export async function POST(request: Request) {
  try {
    const user = await getSignedInUser();
    const auth = authorizeApprovalRequest(user, process.env.SUPERVISOR_EMAILS);
    if (!auth.ok) {
      return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const body = (await request.json()) as { cnic?: unknown };
    const cnic = String(body.cnic ?? "").trim();
    const result = await approveFamilyInDb(cnic, auth.approverName);
    if (!result.ok) {
      return NextResponse.json(result, { status: 400 });
    }

    const data = sanitizeDeskDataForClient(await loadDeskFromDb());
    return NextResponse.json({ ...result, data });
  } catch (error) {
    console.error("POST /api/families/approve failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not approve family. Please try again." },
      { status: 500 }
    );
  }
}
