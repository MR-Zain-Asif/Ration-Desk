import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";

describe("Feature 1: Families", () => {
  it("R1-a: empty head of family name is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R1-b: whitespace-only head of family name is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "   ",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R2-a: valid CNIC format is accepted and saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      status: "eligible",
    });
  });

  it("R2-b: CNIC without dashes, wrong digit count, or spaces is refused", () => {
    const desk = createRationDesk();

    for (const badCnic of ["4210112345671", "42101-123456-1", " 42101-1234567-1 "]) {
      const result = desk.registerFamily({
        name: "Rashid Ali",
        cnic: badCnic,
        phone: "03001234567",
        area: "Orangi",
        members: 4,
        income: 20000,
      });

      expect(result.ok).toBe(false);
      expect(desk.getFamily(badCnic)).toBeUndefined();
    }
  });

  it("R3-a: a phone with 10 digits is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "0300123456",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R3-b: a phone with 12 digits or not starting with 03 is refused", () => {
    const desk = createRationDesk();

    for (const badPhone of ["030012345678", "02131234567"]) {
      const result = desk.registerFamily({
        name: "Rashid Ali",
        cnic: "42101-1111111-1",
        phone: badPhone,
        area: "Orangi",
        members: 4,
        income: 20000,
      });

      expect(result.ok).toBe(false);
      expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
    }
  });

  it("R4-a: an area outside the 5 allowed areas is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-2222222-1",
      phone: "03001234567",
      area: "Clifton",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-2222222-1")).toBeUndefined();
  });

  it("R5-a: 0 family members (below lower limit) is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-3333333-1",
      phone: "03001234567",
      area: "Lyari",
      members: 0,
      income: 0,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-3333333-1")).toBeUndefined();
  });

  it("R5-b: 1 family member (at lower limit) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-3333334-1",
      phone: "03001234567",
      area: "Lyari",
      members: 1,
      income: 8000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-3333334-1")?.members).toBe(1);
  });

  it("R5-c: 20 family members (at upper limit) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-3333335-1",
      phone: "03001234567",
      area: "Lyari",
      members: 20,
      income: 160000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-3333335-1")?.members).toBe(20);
  });

  it("R5-d: 21 family members (above upper limit) and 2.5 members are refused", () => {
    const desk = createRationDesk();

    for (const badMembers of [21, 2.5]) {
      const result = desk.registerFamily({
        name: "Rashid Ali",
        cnic: "42101-3333336-1",
        phone: "03001234567",
        area: "Lyari",
        members: badMembers,
        income: 20000,
      });

      expect(result.ok).toBe(false);
      expect(desk.getFamily("42101-3333336-1")).toBeUndefined();
    }
  });

  it("R6-a: monthly income of 0 rupees is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-4444444-1",
      phone: "03001234567",
      area: "Malir",
      members: 4,
      income: 0,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-4444444-1")?.income).toBe(0);
  });

  it("R6-b: negative income (-1) and decimal income (20000.5) are refused", () => {
    const desk = createRationDesk();

    for (const badIncome of [-1, 20000.5]) {
      const result = desk.registerFamily({
        name: "Rashid Ali",
        cnic: "42101-4444445-1",
        phone: "03001234567",
        area: "Malir",
        members: 4,
        income: badIncome,
      });

      expect(result.ok).toBe(false);
      expect(desk.getFamily("42101-4444445-1")).toBeUndefined();
    }
  });

  it("R7-a: registering the same CNIC twice is refused and keeps original family", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-5555555-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    expect(first.ok).toBe(true);

    const second = desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-5555555-1",
      phone: "03007654321",
      area: "Malir",
      members: 5,
      income: 15000,
    });

    expect(second.ok).toBe(false);
    expect(desk.getFamily("42101-5555555-1")?.name).toBe("Rashid Ali");
  });

  it("R8-a: income of 8,000 per person (40,000 / 5) is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Bilal Khan",
      cnic: "42101-6666661-1",
      phone: "03001234567",
      area: "Korangi",
      members: 5,
      income: 40000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: income of 8,000.33 per person (24,001 / 3) is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-6666662-1",
      phone: "03001234567",
      area: "Korangi",
      members: 3,
      income: 24001,
    });

    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-c: income of 12,000 per person (48,000 / 4) is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Kamran Ahmed",
      cnic: "42101-6666663-1",
      phone: "03001234567",
      area: "Naya Nazimabad",
      members: 4,
      income: 48000,
    });

    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: income of 12,000.33 per person (36,001 / 3) is not_eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Nadia Hussain",
      cnic: "42101-6666664-1",
      phone: "03001234567",
      area: "Naya Nazimabad",
      members: 3,
      income: 36001,
    });

    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R9-a: maskCnic hides the middle 7 digits of a CNIC", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: failed registration returns a clear error and changes no existing data", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    const before = desk.getData();

    const failed = desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-9999999-1",
      phone: "03001234567",
      area: "Clifton",
      members: 4,
      income: 20000,
    });

    expect(failed.ok).toBe(false);
    if (!failed.ok) {
      expect(failed.error.trim().length).toBeGreaterThan(0);
    }
    expect(desk.getFamily("42101-9999999-1")).toBeUndefined();
    expect(desk.getData()).toEqual(before);
  });
});
