import { describe, expect, it } from "vitest";
import { authorizeApprovalRequest, canApprove, getUserRole } from "@/lib/auth-rules";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";

describe("Level 3: Login and roles", () => {
  it("A1-a: lazy auth helpers do not crash when imported without Supabase env vars", () => {
    expect(typeof canApprove).toBe("function");
    expect(typeof getUserRole).toBe("function");
  });

  it("A2-a: authorizeApprovalRequest returns 401 when no user session is signed in", () => {
    const result = authorizeApprovalRequest(null, "lead@rationdesk.test");
    expect(result).toMatchObject({ ok: false, status: 401 });
  });

  it("A3-a: getUserRole returns volunteer for non-supervisor signed-in users and supervisor for listed emails", () => {
    const supervisors = "lead@rationdesk.test, Admin.Karachi@rationdesk.test ";
    expect(getUserRole("vol1@rationdesk.test", supervisors)).toBe("volunteer");
    expect(getUserRole("admin.karachi@rationdesk.test", supervisors)).toBe("supervisor");
  });

  it("A4-a: canApprove matches comma-separated SUPERVISOR_EMAILS case-insensitively with whitespace trimmed", () => {
    const supervisors = "lead@rationdesk.test, Admin.Karachi@rationdesk.test ";
    expect(canApprove("admin.karachi@rationdesk.test", supervisors)).toBe(true);
    expect(canApprove("LEAD@RationDesk.test", supervisors)).toBe(true);
    expect(canApprove("vol1@rationdesk.test", supervisors)).toBe(false);
    expect(canApprove("", supervisors)).toBe(false);
    expect(canApprove("lead@rationdesk.test", "")).toBe(false);
  });

  it("A5-a: approveFamily promotes a review family to eligible, records approvedBy, and unlocks distribute()", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) {
      desk.addStock(item, 100);
    }
    desk.registerFamily({
      name: "Kamran Ahmed",
      cnic: "42101-7777777-1",
      phone: "03001234567",
      area: "Korangi",
      members: 4,
      income: 40000, // 10,000 per person -> review
    });

    expect(desk.getFamily("42101-7777777-1")?.status).toBe("review");
    expect(desk.distribute("42101-7777777-1", "2026-12-14").ok).toBe(false);

    const approval = desk.approveFamily?.("42101-7777777-1", "lead@rationdesk.test");
    expect(approval).toMatchObject({
      ok: true,
      status: "eligible",
      approvedBy: "lead@rationdesk.test",
    });
    expect(desk.getFamily("42101-7777777-1")).toMatchObject({
      status: "eligible",
      approvedBy: "lead@rationdesk.test",
    });

    const ration = desk.distribute("42101-7777777-1", "2026-12-14");
    expect(ration).toMatchObject({ ok: true, slip: "SLIP-0001" });
  });

  it("A6-a: approveFamily refuses unregistered, already-eligible, and not_eligible families without changes", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Rashid",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000, // eligible
    });
    desk.registerFamily({
      name: "Tariq",
      cnic: "42101-8888888-1",
      phone: "03001234562",
      area: "Malir",
      members: 4,
      income: 60000, // not_eligible
    });

    expect(desk.approveFamily?.("42101-9999999-1", "lead@rationdesk.test").ok).toBe(false);
    expect(desk.approveFamily?.("42101-1111111-1", "lead@rationdesk.test").ok).toBe(false);
    expect(desk.approveFamily?.("42101-8888888-1", "lead@rationdesk.test").ok).toBe(false);
    expect(desk.getFamily("42101-8888888-1")?.status).toBe("not_eligible");
  });

  it("A7-a: authorizeApprovalRequest returns 403 Forbidden for a signed-in volunteer and blocks approval", () => {
    const supervisors = "lead@rationdesk.test";
    const result = authorizeApprovalRequest({ email: "vol1@rationdesk.test" }, supervisors);
    expect(result).toMatchObject({ ok: false, status: 403 });

    const supervisorOk = authorizeApprovalRequest(
      { email: "lead@rationdesk.test", name: "Lead Supervisor" },
      supervisors
    );
    expect(supervisorOk).toMatchObject({ ok: true, approverName: "Lead Supervisor" });
  });
});
