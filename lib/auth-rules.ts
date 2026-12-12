export type UserRole = "supervisor" | "volunteer";

export type SessionUser = {
  email?: string | null;
  name?: string | null;
};

export function parseSupervisorEmails(_envValue?: string): string[] {
  throw new Error("Not built yet");
}

export function canApprove(_email: string | null | undefined, _supervisorsEnv?: string): boolean {
  throw new Error("Not built yet");
}

export function getUserRole(_email: string | null | undefined, _supervisorsEnv?: string): UserRole {
  throw new Error("Not built yet");
}

export function authorizeApprovalRequest(
  _user: SessionUser | null | undefined,
  _supervisorsEnv?: string
): { ok: true; approverName: string } | { ok: false; status: 401 | 403; error: string } {
  throw new Error("Not built yet");
}
