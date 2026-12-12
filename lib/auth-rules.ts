export type UserRole = "supervisor" | "volunteer";

export type SessionUser = {
  email?: string | null;
  name?: string | null;
};

export function parseSupervisorEmails(envValue?: string): string[] {
  if (!envValue) {
    return [];
  }
  return envValue
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);
}

export function canApprove(email: string | null | undefined, supervisorsEnv?: string): boolean {
  if (!email) {
    return false;
  }
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  const supervisors = parseSupervisorEmails(supervisorsEnv);
  return supervisors.includes(normalized);
}

export function getUserRole(email: string | null | undefined, supervisorsEnv?: string): UserRole {
  return canApprove(email, supervisorsEnv) ? "supervisor" : "volunteer";
}

export function authorizeApprovalRequest(
  user: SessionUser | null | undefined,
  supervisorsEnv?: string
): { ok: true; approverName: string } | { ok: false; status: 401 | 403; error: string } {
  const email = user?.email?.trim() ?? "";
  if (!email) {
    return { ok: false, status: 401, error: "Sign in required." };
  }
  if (!canApprove(email, supervisorsEnv)) {
    return { ok: false, status: 403, error: "Only a supervisor can approve review families." };
  }
  const approverName = user?.name?.trim() || email;
  return { ok: true, approverName };
}
