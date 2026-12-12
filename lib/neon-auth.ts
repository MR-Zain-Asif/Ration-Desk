import { createNeonAuth } from "@neon/auth/next/server";

export function getNeonAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret) {
    throw new Error(
      "Neon Auth is not configured. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET."
    );
  }

  return createNeonAuth({
    baseUrl,
    cookies: {
      secret,
    },
  });
}

export async function getSignedInUser(): Promise<{ email: string; name?: string } | null> {
  try {
    const auth = getNeonAuth();
    const { data } = await auth.getSession();
    const email = data?.user?.email;
    if (!email) {
      return null;
    }
    const name = typeof data.user.name === "string" ? data.user.name : undefined;
    return { email, name };
  } catch {
    return null;
  }
}
