import { NextResponse } from "next/server";
import { getUserRole } from "@/lib/auth-rules";
import { getSignedInUser } from "@/lib/supabase-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSignedInUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    user: {
      email: user.email,
      name: user.name ?? null,
      role: getUserRole(user.email, process.env.SUPERVISOR_EMAILS),
    },
  });
}
